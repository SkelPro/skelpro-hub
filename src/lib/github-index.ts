import { createSign } from "node:crypto";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { toTemplateDoc } from "./template";
import type { BranchInfo, TemplateDoc, TemplateEntry } from "./types";

/**
 * Reads templates straight from GitHub, as the SkelPro App.
 *
 * GitHub is the store: every repo someone chose when installing the App is
 * read, and each `templates/*.json` on its default branch becomes an entry.
 * The result is kept in memory for CACHE_MS, so a page view costs no GitHub
 * calls most of the time. Only the default branch is read for now.
 *
 * Needs GITHUB_APP_ID and GITHUB_APP_PRIVATE_KEY (Settings → GitHub Apps →
 * your app → Generate a private key).
 */

const API = "https://api.github.com";
const CACHE_MS = 60_000;
const UA = "skelpro-hub";

export function githubIndexConfig() {
  const appId = process.env.GITHUB_APP_ID;
  // Vercel and .env files often store the PEM with literal "\n".
  const privateKey = process.env.GITHUB_APP_PRIVATE_KEY?.replace(/\\n/g, "\n");
  return { appId, privateKey, ready: Boolean(appId && privateKey) };
}

const b64url = (s: string | Buffer) => Buffer.from(s).toString("base64url");

/** A short-lived JWT that authenticates as the App itself. */
function appJwt(): string {
  const { appId, privateKey } = githubIndexConfig();
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  // iat 60s in the past allows for clock drift, as GitHub recommends.
  const body = b64url(JSON.stringify({ iat: now - 60, exp: now + 9 * 60, iss: appId }));
  const sig = createSign("RSA-SHA256").update(`${head}.${body}`).sign(privateKey!);
  return `${head}.${body}.${b64url(sig)}`;
}

/** fetch, retried up to 3 times when the connection itself fails (timeouts, resets). HTTP errors are not retried. */
async function fetchRetry(url: string, init: RequestInit): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fetch(url, init);
    } catch (e) {
      if (attempt >= 3) throw e;
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
}

/**
 * Downloads a file's text, retrying the whole download (not just the connection) up to 3 times.
 * Large templates (with embedded images) can be cut off mid-body by a flaky connection.
 */
async function fetchTextRetry(url: string, init: RequestInit): Promise<{ ok: boolean; status: number; text: string }> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, init);
      return { ok: res.ok, status: res.status, text: res.ok ? await res.text() : "" };
    } catch (e) {
      if (attempt >= 3) throw e;
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
}

async function gh<T>(path: string, auth: string, init?: RequestInit): Promise<T> {
  const res = await fetchRetry(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${auth}`, Accept: "application/vnd.github+json", "User-Agent": UA, ...init?.headers },
    cache: "no-store",
  });
  if (!res.ok) throw Object.assign(new Error(`GitHub ${path}: ${res.status}`), { status: res.status });
  return res.json() as Promise<T>;
}

const tokens = new Map<number, { token: string; expires: number }>();

async function installationToken(id: number): Promise<string> {
  const cached = tokens.get(id);
  if (cached && cached.expires - Date.now() > 5 * 60_000) return cached.token;
  const { token, expires_at } = await gh<{ token: string; expires_at: string }>(`/app/installations/${id}/access_tokens`, appJwt(), {
    method: "POST",
  });
  tokens.set(id, { token, expires: Date.parse(expires_at) });
  return token;
}

interface Repo {
  name: string;
  private: boolean;
  default_branch: string;
  owner: { login: string };
}

export interface IndexedTemplate {
  entry: TemplateEntry;
  /** Template JSON by commit SHA. Only kept for public repos. */
  docs: Map<string, TemplateDoc>;
}


/** Set when a scan couldn't read something because of GitHub or the network, so the result is refreshed sooner. */
let incomplete = false;

async function readRepo(repo: Repo, token: string): Promise<IndexedTemplate[]> {
  const owner = repo.owner.login;
  const base = `/repos/${owner}/${encodeURIComponent(repo.name)}`;
  const head = await gh<{ sha: string; commit: { committer: { date: string } } }>(
    `${base}/commits/${encodeURIComponent(repo.default_branch)}`,
    token,
  );

  let listing: { name: string; path: string; sha: string; type: string }[];
  try {
    listing = await gh(`${base}/contents/templates?ref=${head.sha}`, token);
  } catch (e) {
    if ((e as { status?: number }).status === 404) return []; // No templates/ folder yet.
    throw e;
  }
  if (!Array.isArray(listing)) return [];

  const out: IndexedTemplate[] = [];
  for (const f of listing.filter((x) => x.type === "file" && x.name.endsWith(".json"))) {
    let text: string;
    try {
      const raw = await fetchTextRetry(`${API}${base}/contents/${f.path}?ref=${head.sha}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github.raw+json", "User-Agent": UA },
        cache: "no-store",
      });
      if (!raw.ok) throw new Error(`GitHub ${f.path}: ${raw.status}`);
      text = raw.text;
    } catch (e) {
      console.error(`[hub] couldn't read ${owner}/${repo.name}/${f.path}:`, e);
      incomplete = true;
      continue;
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      continue; // Not valid JSON: skipped, like the seed index does.
    }
    const doc = toTemplateDoc(parsed); // v1 or v2, like the CLI
    if (!doc) continue;

    const info: BranchInfo = {
      branch: repo.default_branch,
      commitSha: head.sha,
      blobSha: f.sha,
      updatedAt: head.commit.committer.date,
      description: doc.description ?? "",
      version: doc.version,
      variables: Object.keys(doc.variables ?? {}),
      agentsPresent: Boolean(doc.agents?.instructions),
    };
    out.push({
      entry: {
        owner,
        name: f.name.replace(/\.json$/, ""),
        visibility: repo.private ? "private" : "public",
        repo: repo.name,
        path: f.path,
        defaultBranch: repo.default_branch,
        branches: [info],
      },
      docs: repo.private ? new Map() : new Map([[head.sha, doc]]),
    });
  }
  return out;
}

/** Reads every installation's chosen repos. Keyed by "owner/name", lowercase. */
async function scan(): Promise<Map<string, IndexedTemplate>> {
  const out = new Map<string, IndexedTemplate>();
  incomplete = false;
  const installs = await gh<{ id: number }[]>("/app/installations?per_page=100", appJwt());

  for (const inst of installs) {
    try {
      const token = await installationToken(inst.id);
      const { repositories } = await gh<{ repositories: Repo[] }>("/installation/repositories?per_page=100", token);
      // Sorted so a name used in two repos always resolves to the same one.
      for (const repo of [...repositories].sort((a, b) => a.name.localeCompare(b.name))) {
        try {
          for (const t of await readRepo(repo, token)) {
            const key = `${t.entry.owner.toLowerCase()}/${t.entry.name.toLowerCase()}`;
            if (out.has(key)) {
              console.warn(`[hub] @${t.entry.owner}/${t.entry.name} exists in ${out.get(key)!.entry.repo} and ${repo.name}; keeping the first.`);
              continue;
            }
            out.set(key, t);
          }
        } catch (e) {
          console.error(`[hub] couldn't read ${repo.owner.login}/${repo.name}:`, e);
          incomplete = true;
        }
      }
    } catch (e) {
      console.error(`[hub] couldn't read installation ${inst.id}:`, e);
      incomplete = true;
    }
  }
  return out;
}

/** How soon to try again after a scan that missed something. */
const RETRY_MS = 10_000;

let snapshot: { at: number; ttl: number; data: Map<string, IndexedTemplate> } | undefined;
let inflight: Promise<Map<string, IndexedTemplate>> | undefined;

/** The current index, refreshed at most once per CACHE_MS. Keeps the last good copy if GitHub fails. */
export async function githubSnapshot(): Promise<Map<string, IndexedTemplate>> {
  // Read GitHub per request, never at build time, so a build can't bake in an empty or stale list.
  await connection();
  if (snapshot && Date.now() - snapshot.at < snapshot.ttl) return snapshot.data;
  inflight ??= scan()
    .then((data) => {
      if (incomplete && snapshot) {
        // Something failed to load: keep what we had for it rather than dropping it, and try again soon.
        for (const [key, t] of snapshot.data) if (!data.has(key)) data.set(key, t);
      }
      snapshot = { at: Date.now(), ttl: incomplete ? RETRY_MS : CACHE_MS, data };
      return data;
    })
    .catch((e) => {
      unstable_rethrow(e); // Let Next.js's own control-flow errors through.
      console.error("[hub] GitHub index refresh failed:", e);
      if (snapshot) snapshot = { ...snapshot, at: Date.now(), ttl: RETRY_MS };
      return snapshot?.data ?? new Map<string, IndexedTemplate>();
    })
    .finally(() => {
      inflight = undefined;
    });
  return inflight;
}

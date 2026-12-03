import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { githubIndexConfig, githubSnapshot } from "./github-index";
import { toTemplateDoc } from "./template";
import type { BranchInfo, OwnerSummary, TemplateDoc, TemplateEntry, Visibility } from "./types";

/**
 * The hub's index. Pages and API routes only talk to this interface.
 *
 * Today it is backed by `data/seed`, which mirrors what the indexer would see
 * on GitHub: data/seed/<owner>/<repo>/<branch>/templates/<name>.json.
 * The production version keeps the same entries in KV (filled by the GitHub
 * App webhook) and fetches template bytes from raw.githubusercontent.com at
 * the pinned commit SHA.
 */
export interface HubIndex {
  all(): Promise<TemplateEntry[]>;
  get(owner: string, name: string): Promise<TemplateEntry | undefined>;
  byOwner(owner: string): Promise<TemplateEntry[]>;
  owners(): Promise<OwnerSummary[]>;
  /** Template JSON for a public template at a branch or commit SHA. */
  content(entry: TemplateEntry, branch: BranchInfo): Promise<TemplateDoc | undefined>;
}

const SEED_DIR = path.join(process.cwd(), "data", "seed");
const DEFAULT_BRANCH = "main";

/** Stand-in for GitHub's repo metadata: data/seed/<owner>/<repo>/repo.json. Missing means public. */
async function repoMeta(repoPath: string): Promise<{ private: boolean }> {
  try {
    const meta = JSON.parse(await fs.readFile(path.join(repoPath, "repo.json"), "utf8"));
    return { private: meta?.private === true };
  } catch {
    return { private: false };
  }
}

/** SHA-1 the way git hashes a blob, so it matches what GitHub reports. */
function gitBlobSha(bytes: Buffer): string {
  return createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
}

async function dirs(p: string): Promise<string[]> {
  try {
    return (await fs.readdir(p, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
  } catch {
    return [];
  }
}

function summarize(doc: TemplateDoc): Pick<BranchInfo, "description" | "version" | "variables" | "agentsPresent"> {
  return {
    description: doc.description ?? "",
    version: doc.version,
    variables: Object.keys(doc.variables ?? {}),
    agentsPresent: Boolean(doc.agents?.instructions),
  };
}


interface SeedFile {
  entry: TemplateEntry;
  files: Map<string, string>; // commitSha -> absolute path
}

class SeedIndex implements HubIndex {
  private cache?: Promise<Map<string, SeedFile>>;

  private load(): Promise<Map<string, SeedFile>> {
    // Re-read on every request in dev so edits to data/seed show up.
    if (!this.cache || process.env.NODE_ENV === "development") this.cache = this.scan();
    return this.cache;
  }

  private async scan(): Promise<Map<string, SeedFile>> {
    const out = new Map<string, SeedFile>();
    for (const owner of await dirs(SEED_DIR)) {
      // Any repo can hold templates. Sorted so duplicate names resolve the same way every time.
      const repos = (await dirs(path.join(SEED_DIR, owner))).sort((a, b) => a.localeCompare(b));
      for (const repo of repos) {
        // Visibility follows the repo's GitHub setting, never its name.
        const visibility: Visibility = (await repoMeta(path.join(SEED_DIR, owner, repo))).private ? "private" : "public";
        const repoDir = repo;

        const branches = (await dirs(path.join(SEED_DIR, owner, repoDir))).sort((a, b) =>
          a === DEFAULT_BRANCH ? -1 : b === DEFAULT_BRANCH ? 1 : a.localeCompare(b),
        );
        for (const branch of branches) {
          const tplDir = path.join(SEED_DIR, owner, repoDir, branch, "templates");
          let names: string[] = [];
          try {
            names = (await fs.readdir(tplDir)).filter((f) => f.endsWith(".json"));
          } catch {
            continue;
          }
          // A stand-in for the branch head commit: stable while the branch is unchanged.
          const commitSha = createHash("sha1").update(`${owner}/${repo}@${branch}`).update(names.join()).digest("hex");

          for (const file of names) {
            const abs = path.join(tplDir, file);
            const bytes = await fs.readFile(abs);
            let parsed: unknown;
            try {
              parsed = JSON.parse(bytes.toString("utf8"));
            } catch {
              continue; // The real indexer reports this to the owner instead.
            }
            const doc = toTemplateDoc(parsed); // v1 or v2, like the CLI
    if (!doc) continue;

            const name = file.replace(/\.json$/, "");
            const key = `${owner.toLowerCase()}/${name.toLowerCase()}`;
            const blobSha = gitBlobSha(bytes);
            const stat = await fs.stat(abs);
            const info: BranchInfo = { branch, commitSha, blobSha, updatedAt: stat.mtime.toISOString(), ...summarize(doc) };

            let item = out.get(key);
            if (item && item.entry.repo !== repo) {
              // @owner/name must point to one file. The first repo wins; the real indexer tells the owner.
              if (branch === DEFAULT_BRANCH) {
                console.warn(`[hub] @${owner}/${name} exists in ${item.entry.repo} and ${repo}; keeping ${item.entry.repo}.`);
              }
              continue;
            }
            if (!item) {
              if (branch !== DEFAULT_BRANCH) continue; // Only exists on a side branch: skip for now.
              item = {
                entry: { owner, name, visibility, repo, path: `templates/${file}`, defaultBranch: DEFAULT_BRANCH, branches: [] },
                files: new Map(),
              };
              out.set(key, item);
            }
            // A branch is listed for a template only if the file differs from the default branch.
            const base = item.entry.branches[0];
            if (base && base.blobSha === blobSha) continue;
            item.entry.branches.push(info);
            item.files.set(commitSha, abs);
          }
        }
      }
    }
    return out;
  }

  async all() {
    return [...(await this.load()).values()].map((s) => s.entry);
  }

  async get(owner: string, name: string) {
    return (await this.load()).get(`${owner.toLowerCase()}/${name.toLowerCase()}`)?.entry;
  }

  async byOwner(owner: string) {
    const o = owner.toLowerCase();
    return (await this.all()).filter((e) => e.owner.toLowerCase() === o).sort((a, b) => a.name.localeCompare(b.name));
  }

  async owners() {
    const map = new Map<string, OwnerSummary>();
    for (const e of await this.all()) {
      const s = map.get(e.owner) ?? { login: e.owner, publicCount: 0, privateCount: 0 };
      if (e.visibility === "public") s.publicCount++;
      else s.privateCount++;
      map.set(e.owner, s);
    }
    return [...map.values()];
  }

  async content(entry: TemplateEntry, branch: BranchInfo) {
    if (entry.visibility !== "public") return undefined; // Private bytes only go out through the unlock endpoint.
    const item = (await this.load()).get(`${entry.owner.toLowerCase()}/${entry.name.toLowerCase()}`);
    const abs = item?.files.get(branch.commitSha);
    if (!abs) return undefined;
    return toTemplateDoc(JSON.parse(await fs.readFile(abs, "utf8")));
  }
}

/** The live index: templates read from the repos people chose for the SkelPro App. */
class GitHubIndex implements HubIndex {
  async all() {
    return [...(await githubSnapshot()).values()].map((t) => t.entry);
  }

  async get(owner: string, name: string) {
    return (await githubSnapshot()).get(`${owner.toLowerCase()}/${name.toLowerCase()}`)?.entry;
  }

  async byOwner(owner: string) {
    const o = owner.toLowerCase();
    return (await this.all()).filter((e) => e.owner.toLowerCase() === o).sort((a, b) => a.name.localeCompare(b.name));
  }

  async owners() {
    const map = new Map<string, OwnerSummary>();
    for (const e of await this.all()) {
      const s = map.get(e.owner) ?? { login: e.owner, publicCount: 0, privateCount: 0 };
      if (e.visibility === "public") s.publicCount++;
      else s.privateCount++;
      map.set(e.owner, s);
    }
    return [...map.values()];
  }

  async content(entry: TemplateEntry, branch: BranchInfo) {
    if (entry.visibility !== "public") return undefined;
    return (await githubSnapshot()).get(`${entry.owner.toLowerCase()}/${entry.name.toLowerCase()}`)?.docs.get(branch.commitSha);
  }
}

/** Real repos when the App's private key is set; the demo data in data/seed otherwise. */
export const hub: HubIndex = githubIndexConfig().ready ? new GitHubIndex() : new SeedIndex();

/** Finds a branch by name, or by a commit SHA prefix of at least 7 characters. */
export function resolveRef(entry: TemplateEntry, ref?: string | null): BranchInfo | undefined {
  if (!ref) return entry.branches[0];
  const byName = entry.branches.find((b) => b.branch === ref);
  if (byName) return byName;
  if (/^[0-9a-f]{7,40}$/i.test(ref)) return entry.branches.find((b) => b.commitSha.startsWith(ref.toLowerCase()));
  return undefined;
}

/** Simple ranked search over public templates. */
export async function searchTemplates(query: string, limit = 50): Promise<TemplateEntry[]> {
  const all = (await hub.all()).filter((e) => e.visibility === "public");
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return sortByUpdated(all).slice(0, limit);

  const scored = all
    .map((e) => {
      const b = e.branches[0];
      const name = e.name.toLowerCase();
      const owner = e.owner.toLowerCase();
      const desc = b.description.toLowerCase();
      const vars = b.variables.join(" ").toLowerCase();
      let score = 0;
      for (const t of terms) {
        if (name === t) score += 10;
        else if (name.includes(t)) score += 6;
        if (owner === t || owner === t.replace(/^@/, "")) score += 5;
        if (desc.includes(t)) score += 3;
        if (vars.includes(t)) score += 1;
      }
      return { e, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.e.name.localeCompare(b.e.name));
  return scored.slice(0, limit).map((x) => x.e);
}

export function sortByUpdated(list: TemplateEntry[]): TemplateEntry[] {
  return [...list].sort((a, b) => b.branches[0].updatedAt.localeCompare(a.branches[0].updatedAt));
}

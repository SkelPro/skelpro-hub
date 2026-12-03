import { hubUrl } from "./urls";

/**
 * Sign-in goes through the SkelPro GitHub App's user authorization
 * (same endpoints as OAuth, but the token can only reach what the App
 * installation allows: the repos the user picked).
 */
export function githubConfig() {
  const clientId = process.env.GITHUB_APP_CLIENT_ID;
  const clientSecret = process.env.GITHUB_APP_CLIENT_SECRET;
  const slug = process.env.GITHUB_APP_SLUG;
  const sessionReady = (process.env.SESSION_SECRET ?? "").length >= 32;
  return {
    clientId,
    clientSecret,
    slug,
    ready: Boolean(clientId && clientSecret && sessionReady),
  };
}

export const callbackUrl = () => `${hubUrl()}/api/auth/callback`;

export function authorizeUrl(state: string): string {
  const { clientId } = githubConfig();
  const u = new URL("https://github.com/login/oauth/authorize");
  u.searchParams.set("client_id", clientId!);
  u.searchParams.set("redirect_uri", callbackUrl());
  u.searchParams.set("state", state);
  return u.toString();
}

/** Page where the user installs the App on the repos they pick. */
export function installUrl(): string | undefined {
  const { slug } = githubConfig();
  return slug ? `https://github.com/apps/${slug}/installations/new` : undefined;
}

export async function exchangeCode(code: string): Promise<string> {
  const { clientId, clientSecret } = githubConfig();
  const res = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code, redirect_uri: callbackUrl() }),
    cache: "no-store",
  });
  const data = (await res.json()) as { access_token?: string; error_description?: string };
  if (!data.access_token) throw new Error(data.error_description || "GitHub did not return a token.");
  return data.access_token;
}

async function ghGet<T>(token: string, path: string): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": "skelpro-hub" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`GitHub ${path} failed: ${res.status}`);
  return res.json() as Promise<T>;
}

export function fetchUser(token: string): Promise<{ login: string; id: number; avatar_url: string }> {
  return ghGet(token, "/user");
}

/** A repo the user gave the SkelPro App access to. */
export interface ChosenRepo {
  name: string;
  private: boolean;
}

export interface Installation {
  id: number;
  repos: ChosenRepo[];
}

/**
 * The user's own installation of the App and the repos they picked for it.
 * A GitHub App user token only sees this App's installations, so no app id
 * check is needed. Undefined when the App isn't installed on their account yet.
 */
export async function fetchInstallation(token: string, login: string): Promise<Installation | undefined> {
  const { installations } = await ghGet<{ installations: { id: number; account: { login: string } | null }[] }>(
    token,
    "/user/installations?per_page=100",
  );
  const mine = installations.find((i) => i.account?.login.toLowerCase() === login.toLowerCase());
  if (!mine) return undefined;
  const { repositories } = await ghGet<{ repositories: { name: string; private: boolean }[] }>(
    token,
    `/user/installations/${mine.id}/repositories?per_page=100`,
  );
  return { id: mine.id, repos: repositories.map((r) => ({ name: r.name, private: r.private })) };
}

/** GitHub's page for changing which repos the App can read. */
export const installationSettingsUrl = (id: number) => `https://github.com/settings/installations/${id}`;

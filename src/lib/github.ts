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

export async function fetchUser(token: string): Promise<{ login: string; id: number; avatar_url: string }> {
  const res = await fetch("https://api.github.com/user", {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": "skelpro-hub" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`GitHub /user failed: ${res.status}`);
  return res.json();
}

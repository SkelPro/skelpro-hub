import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "skelpro_session";
export const STATE_COOKIE = "skelpro_oauth_state";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export interface Session {
  login: string;
  id: number;
  avatar: string;
  /** The user's SkelPro App installation, if they've chosen repos yet. Refreshed on every sign-in. */
  installationId?: number;
  /** Repos the user chose for templates, by name. */
  repos?: { name: string; private: boolean }[];
  exp: number;
}

function secret(): string | undefined {
  const s = process.env.SESSION_SECRET;
  return s && s.length >= 32 ? s : undefined;
}

const b64 = (s: string) => Buffer.from(s).toString("base64url");
const sign = (data: string, key: string) => createHmac("sha256", key).update(data).digest("base64url");

export function encodeSession(user: Omit<Session, "exp">): string {
  const key = secret();
  if (!key) throw new Error("SESSION_SECRET is not set (needs at least 32 characters).");
  const body = b64(JSON.stringify({ ...user, exp: Math.floor(Date.now() / 1000) + MAX_AGE }));
  return `${body}.${sign(body, key)}`;
}

export function decodeSession(value: string | undefined): Session | undefined {
  const key = secret();
  if (!value || !key) return undefined;
  const [body, sig] = value.split(".");
  if (!body || !sig) return undefined;
  const expected = Buffer.from(sign(body, key));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return undefined;
  try {
    const s = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Session;
    return s.exp > Date.now() / 1000 ? s : undefined;
  } catch {
    return undefined;
  }
}

export async function getSession(): Promise<Session | undefined> {
  return decodeSession((await cookies()).get(SESSION_COOKIE)?.value);
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_AGE,
};

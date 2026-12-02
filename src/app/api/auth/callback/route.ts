import { NextResponse, type NextRequest } from "next/server";
import { exchangeCode, fetchUser, githubConfig } from "@/lib/github";
import { encodeSession, SESSION_COOKIE, sessionCookieOptions, STATE_COOKIE } from "@/lib/session";

export async function GET(req: NextRequest) {
  const fail = (error: string) => {
    const res = NextResponse.redirect(new URL(`/signin?error=${error}`, req.url));
    res.cookies.delete(STATE_COOKIE);
    return res;
  };
  if (!githubConfig().ready) return fail("not-configured");

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  if (!code || !state || state !== req.cookies.get(STATE_COOKIE)?.value) return fail("state");

  try {
    const token = await exchangeCode(code);
    const user = await fetchUser(token);
    // The token is not kept: the hub reads repos with the App installation token.
    const res = NextResponse.redirect(new URL("/setup", req.url));
    res.cookies.set(SESSION_COOKIE, encodeSession({ login: user.login, id: user.id, avatar: user.avatar_url }), sessionCookieOptions);
    res.cookies.delete(STATE_COOKIE);
    return res;
  } catch {
    return fail("github");
  }
}

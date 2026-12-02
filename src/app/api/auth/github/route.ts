import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { authorizeUrl, githubConfig } from "@/lib/github";
import { STATE_COOKIE } from "@/lib/session";

export async function GET(req: Request) {
  if (!githubConfig().ready) {
    return NextResponse.redirect(new URL("/signin?error=not-configured", req.url));
  }
  const state = randomBytes(16).toString("hex");
  const res = NextResponse.redirect(authorizeUrl(state));
  res.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  return res;
}

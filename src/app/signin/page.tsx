import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BoneIcon, CheckIcon, GitHubIcon } from "@/components/Icons";
import { githubConfig } from "@/lib/github";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in" };

const ERRORS: Record<string, string> = {
  "not-configured": "Sign-in isn't set up on this server yet. The GitHub App credentials are missing (see .env.example).",
  state: "The sign-in link expired or was opened in another browser. Try again.",
  github: "GitHub didn't accept the sign-in. Try again.",
};

export default async function SignIn({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getSession()) redirect("/setup");
  const { error } = await searchParams;
  const ready = githubConfig().ready;

  return (
    <section className="wrap center-page">
      <span className="icon-badge">
        <BoneIcon size={26} />
      </span>
      <h1 className="page-title">Join the skeleton crew</h1>
      <p className="lede">
        Continue with GitHub, choose the repo that holds your templates, and they&rsquo;re ready to share. No new password to bury.
      </p>

      <div className="auth">
        {error && ERRORS[error] && (
          <div className="alert" role="alert">
            {ERRORS[error]}
          </div>
        )}
        {ready ? (
          <a href="/api/auth/github" className="btn btn--block">
            <GitHubIcon /> Continue with GitHub
          </a>
        ) : (
          <span className="btn btn--block" aria-disabled="true">
            <GitHubIcon /> Continue with GitHub
          </span>
        )}
        <ul className="checks">
          <li>
            <CheckIcon className="red" /> Reads your username and avatar
          </li>
          <li>
            <CheckIcon className="red" /> Only reads the repo you choose
          </li>
          <li>
            <CheckIcon className="red" /> Never your other repos, email or code
          </li>
        </ul>
      </div>
      <p className="muted small">Just here to dig? You don&rsquo;t need an account to search or scaffold.</p>
    </section>
  );
}

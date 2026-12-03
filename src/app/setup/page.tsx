import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckIcon, GitHubIcon, LockIcon } from "@/components/Icons";
import { installationSettingsUrl, installUrl } from "@/lib/github";
import { getSession } from "@/lib/session";
import { hub } from "@/lib/store";

export const metadata: Metadata = { title: "Set up" };

/** Opens GitHub's new-repo form. The name is only a suggestion; any name works. */
const NEW_REPO_URL = `https://github.com/new?name=skeletons&description=${encodeURIComponent("SkelPro templates")}`;

export default async function Setup() {
  const session = await getSession();
  if (!session) redirect("/signin");

  const repos = session.repos ?? [];
  const install = installUrl();

  if (repos.length && session.installationId) {
    const mine = await hub.byOwner(session.login);
    return (
      <section className="wrap center-page">
        <span className="icon-badge">
          <CheckIcon size={26} />
        </span>
        <span className="eyebrow">You&rsquo;re set up, @{session.login}</span>
        <h1 className="page-title">Ready to share</h1>
        <p className="lede">
          SkelPro reads templates from {repos.length === 1 ? "this repo" : "these repos"}. Put each template in a{" "}
          <code>templates/</code> folder and push.
        </p>

        <ul className="repo-list" aria-label="Your template repos">
          {repos.map((r) => (
            <li key={r.name}>
              <a href={`https://github.com/${session.login}/${r.name}`} className="repo-list__name">
                <GitHubIcon size={15} /> {session.login}/{r.name}
              </a>
              <span className={`tag ${r.private ? "tag--red" : ""}`}>
                {r.private && <LockIcon size={11} />} {r.private ? "private" : "public"}
              </span>
            </li>
          ))}
        </ul>

        <div className="setup-actions">
          <Link href={`/@${session.login}`} className="btn">
            {mine.length ? `Your ${mine.length} template${mine.length === 1 ? "" : "s"}` : "Your profile"}
          </Link>
          <a href={installationSettingsUrl(session.installationId)} className="btn btn--outline">
            Change repos
          </a>
          <form action="/api/auth/signout" method="post">
            <button type="submit" className="btn btn--outline">
              Sign out
            </button>
          </form>
        </div>
        <p className="muted small">Templates in a public repo are shared with everyone. Templates in a private repo stay private.</p>
      </section>
    );
  }

  return (
    <section className="wrap center-page">
      <span className="eyebrow">Welcome, @{session.login}</span>
      <h1 className="page-title">Choose your templates repo</h1>
      <p className="lede">
        Pick the GitHub repo that holds your templates. Any repo and any name work. Don&rsquo;t have one yet? Create it first, then
        choose it.
      </p>

      <div className="setup-actions">
        {install ? (
          <a className="btn btn--red" href={install}>
            <GitHubIcon /> Choose a repo
          </a>
        ) : (
          <span className="btn" aria-disabled="true">
            <GitHubIcon /> Choose a repo
          </span>
        )}
        <a className="btn btn--outline" href={NEW_REPO_URL}>
          Create a new repo
        </a>
      </div>
      {!install && <p className="muted small">The SkelPro GitHub App isn&rsquo;t configured on this server yet.</p>}

      <p className="muted small" style={{ maxWidth: "52ch" }}>
        On GitHub, select <strong>Only select repositories</strong> and pick your repo. SkelPro brings you back here. Already chose
        one?{" "}
        <a className="link" href="/api/auth/github">
          Refresh
        </a>
        .
      </p>

      <form action="/api/auth/signout" method="post">
        <button type="submit" className="btn btn--outline btn--sm">
          Sign out
        </button>
      </form>
    </section>
  );
}

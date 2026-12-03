import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { installUrl } from "@/lib/github";
import { getSession } from "@/lib/session";
import { hub } from "@/lib/store";

export const metadata: Metadata = { title: "Set up" };

export default async function Setup() {
  const session = await getSession();
  if (!session) redirect("/signin");

  const mine = await hub.byOwner(session.login);
  const install = installUrl();
  const newRepo = (name: string, visibility: "public" | "private") =>
    `https://github.com/new?name=${name}&visibility=${visibility}&description=${encodeURIComponent("SkelPro templates")}`;

  return (
    <section className="wrap center-page">
      <span className="eyebrow">Welcome, @{session.login}</span>
      <h1 className="page-title">Build your boneyard</h1>
      <p className="lede">Any repo can be a boneyard. Three steps and your skeletons are on the hub.</p>

      <ol className="timeline" style={{ marginTop: 16 }}>
        <li>
          <span className="step__num">01</span>
          <h3>Pick a repo, or create one</h3>
          <p>
            Use any repo with a <code>templates/</code> folder. Public repo = public skeletons; private repo = skeletons in the
            closet. Starting fresh? Create one:
          </p>
          <div className="actions">
            <a className="btn btn--sm" href={newRepo("SKeletons", "public")}>
              Create SKeletons
            </a>
            <a className="btn btn--outline btn--sm" href={newRepo("SKeletons-private", "private")}>
              Create a private repo
            </a>
          </div>
        </li>
        <li>
          <span className="step__num">02</span>
          <h3>Install the SkelPro app</h3>
          <p>
            Choose <strong>Only select repositories</strong> and pick the repos that hold your templates. The hub re-indexes on
            every push.
          </p>
          <div className="actions">
            {install ? (
              <a className="btn btn--red btn--sm" href={install}>
                Install the app
              </a>
            ) : (
              <span className="muted small">The app isn&rsquo;t configured on this server yet.</span>
            )}
          </div>
        </li>
        <li>
          <span className="step__num">03</span>
          <h3>Publish a skeleton</h3>
          <p>
            Put each template file in the repo&rsquo;s <code>templates/</code> folder, such as <code>templates/node-api.json</code>,
            and push. Publishing straight from the CLI is coming soon.
          </p>
          <p className="muted small" style={{ marginTop: 8 }}>
            Give each template a name you haven&rsquo;t used in your other repos. If two repos have the same name, the hub keeps the
            one in the repo that comes first alphabetically and skips the other.
          </p>
        </li>
      </ol>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <Link href={`/@${session.login}`} className="btn">
          {mine.length ? `Your ${mine.length} skeletons` : "Your profile"}
        </Link>
        <form action="/api/auth/signout" method="post">
          <button type="submit" className="btn btn--outline">
            Sign out
          </button>
        </form>
      </div>
    </section>
  );
}

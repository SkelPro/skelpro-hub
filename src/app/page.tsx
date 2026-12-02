import Link from "next/link";
import { BoneIcon } from "@/components/Icons";
import { SearchBox } from "@/components/SearchBox";
import { GhostCard, TemplateCard } from "@/components/TemplateCard";
import { XRay } from "@/components/XRay";
import { hub, sortByUpdated } from "@/lib/store";
import { fileTree } from "@/lib/template";

export default async function Home() {
  const all = await hub.all();
  const publicTemplates = sortByUpdated(all.filter((e) => e.visibility === "public"));
  const owners = await hub.owners();

  // The hero x-ray shows a real template from the index.
  const featured = (await hub.get("skelpro", "node-api")) ?? publicTemplates[0];
  const featuredDoc = featured ? await hub.content(featured, featured.branches[0]) : undefined;

  const latest = publicTemplates.slice(0, 5);

  return (
    <>
      <section className="hero">
        <div className="wrap hero__grid">
          <div className="hero__copy">
            <span className="pill">
              <span className="pill__dot">
                <BoneIcon size={13} />
              </span>
              No skeletons in our closet. We store zero templates.
            </span>
            <h1 className="hero__title">
              Good projects have <span className="red">good bones.</span>
            </h1>
            <p className="hero__lede">
              Find project skeletons that developers keep in their own GitHub repos. Pick the bones you like and raise a new project in
              one command.
            </p>
            <SearchBox />
            <div className="hero__stats">
              <span>
                <strong>{publicTemplates.length}</strong> skeletons
              </span>
              <span>
                <strong>{owners.length}</strong> authors
              </span>
              <span>
                <strong>0</strong> bytes stored here
              </span>
            </div>
          </div>
          {featured && featuredDoc && (
            <XRay
              title={`@${featured.owner}/${featured.name}`}
              tree={fileTree(featuredDoc.files)}
              command={`npx skelpro create my-api @${featured.owner}/${featured.name}`}
            />
          )}
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section__head">
            <div>
              <span className="eyebrow">How it works</span>
              <h2 className="section__title">From bare bones to running code</h2>
            </div>
          </div>
          <div className="steps">
            <div className="step">
              <span className="step__num">01</span>
              <h3>Sign in with GitHub</h3>
              <p>
                Install the SkelPro app on the repos that hold your templates. <code>SKeletons</code> is a good default.
              </p>
              <span className="step__quip">No new password to bury.</span>
            </div>
            <div className="step">
              <span className="step__num">02</span>
              <h3>Push your skeletons</h3>
              <p>
                Put templates in <code>templates/</code>. Every push is indexed, and each branch becomes a variant with its own pinned URL.
              </p>
              <span className="step__quip">Your repo is the boneyard.</span>
            </div>
            <div className="step">
              <span className="step__num">03</span>
              <h3>Anyone raises it</h3>
              <p>People and their agents scaffold it in one command. Agents show you the author and commit, and wait for your OK.</p>
              <span className="step__quip">Bones in, project out.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--soft">
        <div className="wrap">
          <div className="section__head">
            <div>
              <span className="eyebrow">Fresh bones</span>
              <h2 className="section__title">Latest skeletons</h2>
            </div>
            <Link href="/search" className="btn btn--outline btn--sm">
              Browse all
            </Link>
          </div>
          <div className="cards">
            {latest.map((e) => (
              <TemplateCard key={`${e.owner}/${e.name}`} entry={e} />
            ))}
            <GhostCard />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap" style={{ display: "grid", gap: 48 }}>
          <div style={{ display: "grid", gap: 24 }}>
            <div className="section__head" style={{ marginBottom: 0 }}>
              <div>
                <span className="eyebrow">From the terminal</span>
                <h2 className="section__title">Dig one up</h2>
                <p className="section__sub">Search, pin to the commit you reviewed, and scaffold. Private skeletons need a passcode, entered once.</p>
              </div>
            </div>
            <div className="terminal">
              <pre>
                <span className="c"># find a skeleton</span>
                {"\n"}
                <span className="p">$ </span>npx skelpro search api{"\n\n"}
                <span className="c"># raise it, pinned so the bones never shift</span>
                {"\n"}
                <span className="p">$ </span>npx skelpro create my-api @skelpro/node-api#a518c37{"\n\n"}
                <span className="c"># a private one: unlock the closet first</span>
                {"\n"}
                <span className="p">$ </span>npx skelpro unlock @team/acme-api
              </pre>
            </div>
          </div>

          <div className="banner">
            <div>
              <h2>Got a project with good bones?</h2>
              <p>Share its skeleton. It stays in your repo; we just help people find it.</p>
            </div>
            <Link href="/signin" className="btn btn--red">
              <BoneIcon size={16} /> Publish a skeleton
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GitHubIcon, LockIcon } from "@/components/Icons";
import { TemplateCard } from "@/components/TemplateCard";
import { hub } from "@/lib/store";

type Params = Promise<{ owner: string }>;

const clean = (s: string) => decodeURIComponent(s).replace(/^@/, "");

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return { title: `@${clean((await params).owner)}` };
}

export default async function OwnerPage({ params }: { params: Params }) {
  const owner = clean((await params).owner);
  const templates = await hub.byOwner(owner);
  if (!templates.length) notFound();

  const login = templates[0].owner;
  const pub = templates.filter((t) => t.visibility === "public");
  const priv = templates.filter((t) => t.visibility === "private");

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <div className="owner-head">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://github.com/${login}.png?size=128`} alt="" width={64} height={64} />
            <div style={{ display: "grid", gap: 4 }}>
              <h1 className="page-title">@{login}</h1>
              <a href={`https://github.com/${login}`} className="muted small" style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                <GitHubIcon size={14} /> github.com/{login}
              </a>
            </div>
          </div>
          <div className="tags">
            <span className="tag tag--ink">{pub.length} public</span>
            {priv.length > 0 && (
              <span className="tag tag--red">
                <LockIcon size={11} /> {priv.length} in the closet
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 48 }}>
        <div className="wrap" style={{ display: "grid", gap: 56 }}>
          <div>
            <div className="section__head" style={{ marginBottom: 20 }}>
              <div>
                <span className="eyebrow">Public repos</span>
                <h2 className="block__title" style={{ fontSize: 22 }}>
                  Public skeletons
                </h2>
              </div>
            </div>
            {pub.length ? (
              <div className="cards">
                {pub.map((e) => (
                  <TemplateCard key={e.name} entry={e} showOwner={false} />
                ))}
              </div>
            ) : (
              <p className="muted">No public skeletons yet. Just dust.</p>
            )}
          </div>

          {priv.length > 0 && (
            <div>
              <div className="section__head" style={{ marginBottom: 20 }}>
                <div>
                  <span className="eyebrow">Private repos</span>
                  <h2 className="block__title" style={{ fontSize: 22 }}>
                    Skeletons in the closet
                  </h2>
                  <p className="section__sub small">Private. You&rsquo;ll need a passcode from @{login}.</p>
                </div>
              </div>
              <div className="cards">
                {priv.map((e) => (
                  <TemplateCard key={e.name} entry={e} showOwner={false} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import { SkullIcon } from "@/components/Icons";
import { SearchBox } from "@/components/SearchBox";
import { TemplateCard } from "@/components/TemplateCard";
import { searchTemplates } from "@/lib/store";

export const metadata: Metadata = { title: "Templates" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 200);
  const results = await searchTemplates(q);

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <span className="eyebrow">{q ? "Search" : "The boneyard"}</span>
          <h1 className="page-title">{q ? <>Results for &ldquo;{q}&rdquo;</> : "All skeletons"}</h1>
          <p className="page-lede">Public templates from every author, ready to raise.</p>
          <SearchBox defaultValue={q} autoFocus={!q} />
        </div>
      </section>
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="wrap">
          {results.length ? (
            <>
              <p className="muted small" style={{ marginBottom: 16 }}>
                {results.length} skeleton{results.length === 1 ? "" : "s"} found
              </p>
              <div className="cards">
                {results.map((e) => (
                  <TemplateCard key={`${e.owner}/${e.name}`} entry={e} />
                ))}
              </div>
            </>
          ) : (
            <div className="center-page">
              <span className="icon-badge">
                <SkullIcon size={26} />
              </span>
              <h2 className="section__title">No bones found</h2>
              <p className="lede">Nothing matches &ldquo;{q}&rdquo;. Try a language or framework, like python or api.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

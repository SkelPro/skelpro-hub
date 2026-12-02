import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyField } from "@/components/CopyField";
import { FileTree } from "@/components/FileTree";
import { BranchIcon, GitHubIcon, LockIcon, SkullIcon } from "@/components/Icons";
import { hub, resolveRef } from "@/lib/store";
import { countFiles, fileTree, ruleRows, variableRows } from "@/lib/template";
import type { BranchInfo, TemplateEntry } from "@/lib/types";
import { createCommand, githubFileUrl, rawUrl, shortSha, siteUrl, templatePath, timeAgo } from "@/lib/urls";

type Params = Promise<{ owner: string; name: string }>;
type Search = Promise<{ ref?: string }>;

const clean = (s: string) => decodeURIComponent(s).replace(/^@/, "");

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { owner, name } = await params;
  const e = await hub.get(clean(owner), name);
  if (!e) return { title: "Not found" };
  return {
    title: `@${e.owner}/${e.name}`,
    description: e.visibility === "public" ? e.branches[0].description : "A private SkelPro template.",
  };
}

export default async function TemplatePage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { owner, name } = await params;
  const { ref } = await searchParams;
  const entry = await hub.get(clean(owner), name);
  if (!entry) notFound();
  const branch = resolveRef(entry, ref);
  if (!branch) notFound();

  return entry.visibility === "private" ? <Locked entry={entry} /> : <Detail entry={entry} branch={branch} />;
}

function Crumbs({ entry }: { entry: TemplateEntry }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <Link href={`/@${entry.owner}`}>@{entry.owner}</Link>
      <span aria-hidden="true">/</span>
      <span>{entry.repo}</span>
      <span aria-hidden="true">/</span>
      <span>{entry.path}</span>
    </nav>
  );
}

async function Detail({ entry, branch }: { entry: TemplateEntry; branch: BranchInfo }) {
  const doc = await hub.content(entry, branch);
  const isDefault = branch.branch === entry.defaultBranch;

  const head = (
    <section className="page-head">
      <div className="wrap">
        <Crumbs entry={entry} />
        <h1 className="page-title page-title--mono">{entry.name}</h1>
        <p className="page-lede">{branch.description}</p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          {entry.branches.length > 1 && (
            <nav className="segmented" aria-label="Branches">
              {entry.branches.map((b) => (
                <Link
                  key={b.branch}
                  href={templatePath(entry, b.branch === entry.defaultBranch ? undefined : b.branch)}
                  aria-current={b.branch === branch.branch}
                  scroll={false}
                >
                  <BranchIcon size={12} />
                  {b.branch}
                  {b.branch === entry.defaultBranch && <span className="segmented__default">default</span>}
                </Link>
              ))}
            </nav>
          )}
          <div className="tags">
            {branch.version && <span className="tag tag--ink">v{branch.version}</span>}
            {doc && <span className="tag">SkelPro v{doc.skelpro ?? 1}</span>}
            {branch.agentsPresent && <span className="tag tag--red">agent instructions</span>}
          </div>
        </div>
      </div>
    </section>
  );

  if (!doc) {
    return (
      <>
        {head}
        <div className="wrap center-page">
          <p className="lede">Couldn&rsquo;t read these bones from GitHub right now. Try again in a minute.</p>
        </div>
      </>
    );
  }

  const tree = fileTree(doc.files);
  const vars = variableRows(doc);
  const rules = ruleRows(doc);
  const layout = Object.entries(doc.layout ?? {});

  return (
    <>
      {head}
      <div className="wrap detail">
        <div className="detail__main">
          <section className="block" aria-labelledby="files">
            <div className="block__head">
              <h2 className="block__title" id="files">
                Skeleton
              </h2>
              <span className="block__sub">x-ray of {countFiles(tree)} files</span>
            </div>
            <FileTree nodes={tree} />
          </section>

          {vars.length > 0 && (
            <section className="block" aria-labelledby="vars">
              <div className="block__head">
                <h2 className="block__title" id="vars">
                  Variables
                </h2>
                <span className="block__sub">asked when you raise it</span>
              </div>
              <div className="panel table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Default</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vars.map((v) => (
                      <tr key={v.name}>
                        <td>
                          <code>{v.name}</code>
                          {v.required && (
                            <span className="req" title="Required">
                              *
                            </span>
                          )}
                        </td>
                        <td>
                          <span className="tag">{v.choices ? v.choices.join(" | ") : v.type}</span>
                        </td>
                        <td>{v.defaultValue ? <code>{v.defaultValue}</code> : <span className="muted">—</span>}</td>
                        <td>{v.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {(layout.length > 0 || rules.length > 0) && (
            <section className="block" aria-labelledby="rules">
              <div className="block__head">
                <h2 className="block__title" id="rules">
                  Backbone rules
                </h2>
                <span className="block__sub">skelpro check keeps it standing straight</span>
              </div>
              <div className="panel">
                {layout.map(([p, l]) => (
                  <div className="rule" key={`layout-${p}`}>
                    <span className="rule__sev tag">{l.required ? "required" : "folder"}</span>
                    <span>
                      <code>{p}</code>
                      {l.purpose && <span className="muted"> — {l.purpose}</span>}
                    </span>
                    {l.naming && <span className="rule__fix">Naming: {l.naming}</span>}
                  </div>
                ))}
                {rules.map((r) => (
                  <div className="rule" key={r.id}>
                    <span className={`rule__sev tag ${r.severity === "error" ? "tag--red" : ""}`}>{r.severity}</span>
                    <span>
                      <code>{r.id}</code> <span className="muted">— {r.summary}</span>
                    </span>
                    {r.fix && <span className="rule__fix">{r.fix}</span>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {doc.agents?.instructions && (
            <section className="block" aria-labelledby="agents">
              <div className="block__head">
                <h2 className="block__title" id="agents">
                  Instructions for agents
                </h2>
              </div>
              <div className="notice">
                <span className="notice__title">
                  <SkullIcon size={16} className="red" /> Written by @{entry.owner}. Read before you raise it.
                </span>
                <p>
                  These go into the project&rsquo;s <code>AGENTS.md</code>
                  {doc.agents.pointerFiles?.length
                    ? doc.agents.pointerFiles.map((f) => (
                        <span key={f}>
                          {" "}
                          and <code>{f}</code>
                        </span>
                      ))
                    : null}
                  , and your coding agent will follow them.
                </p>
                <blockquote>{doc.agents.instructions}</blockquote>
              </div>
            </section>
          )}
        </div>

        <aside className="detail__aside" aria-label="Use this template">
          <div className="panel panel--pad">
            <div style={{ display: "grid", gap: 4 }}>
              <h2 className="panel__title">Raise this skeleton</h2>
              <p className="muted small">Pinned to commit {shortSha(branch.commitSha)}, so the bones never shift.</p>
            </div>
            <CopyField label="Command" value={createCommand(entry, branch, true)} dark />
            <CopyField label="Site URL" value={siteUrl(entry)} />
            <CopyField label={isDefault ? "Raw URL" : `Raw URL (${branch.branch})`} value={rawUrl(entry, branch.branch)} hint="Follows the latest push." />
            <CopyField label="Pinned URL" value={rawUrl(entry, branch.commitSha)} hint="Never changes. Best for agents and skelpro update." />
          </div>
          <div className="panel panel--pad" style={{ gap: 8 }}>
            <dl className="facts">
              <dt>Author</dt>
              <dd>
                <Link href={`/@${entry.owner}`} className="link">
                  @{entry.owner}
                </Link>
              </dd>
              <dt>Branch</dt>
              <dd>{branch.branch}</dd>
              <dt>Commit</dt>
              <dd>
                <code>{shortSha(branch.commitSha)}</code>
              </dd>
              <dt>Updated</dt>
              <dd>{timeAgo(branch.updatedAt)}</dd>
            </dl>
            <a className="btn btn--outline btn--sm btn--block" href={githubFileUrl(entry, branch.commitSha)}>
              <GitHubIcon size={14} /> View source on GitHub
            </a>
          </div>
        </aside>
      </div>
    </>
  );
}

function Locked({ entry }: { entry: TemplateEntry }) {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <Crumbs entry={entry} />
          <h1 className="page-title page-title--mono">{entry.name}</h1>
          <div className="tags">
            <span className="tag tag--red">
              <LockIcon size={11} /> private
            </span>
          </div>
        </div>
      </section>
      <div className="wrap center-page">
        <span className="icon-badge">
          <LockIcon size={24} />
        </span>
        <h2 className="section__title">This skeleton stays in the closet</h2>
        <p className="lede">
          @{entry.owner} shares it with a passcode. Enter it once in your terminal. It&rsquo;s saved on your machine, so your agent never
          sees it.
        </p>
        <div className="stack">
          <CopyField label="1. Unlock" value={`npx skelpro unlock @${entry.owner}/${entry.name}`} dark />
          <CopyField label="2. Raise it" value={`npx skelpro create my-app @${entry.owner}/${entry.name}`} dark />
        </div>
        <p className="muted small">No passcode? Ask @{entry.owner} to let you in.</p>
      </div>
    </>
  );
}

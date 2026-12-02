import type { BranchInfo, TemplateEntry } from "./types";

export function hubUrl(): string {
  return (process.env.HUB_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export const shortSha = (sha: string) => sha.slice(0, 7);

/** https://<hub>/@owner/name */
export function siteUrl(e: TemplateEntry): string {
  return `${hubUrl()}/@${e.owner}/${e.name}`;
}

/** Path on this site, keeping a non-default branch in the query string. */
export function templatePath(e: Pick<TemplateEntry, "owner" | "name">, ref?: string): string {
  return `/@${e.owner}/${e.name}${ref ? `?ref=${encodeURIComponent(ref)}` : ""}`;
}

/**
 * The second URL on a template page. Public: the raw GitHub file, which
 * `skelpro create <dir> <url>` already accepts. Private: the hub's raw
 * endpoint, which needs the passcode saved by `skelpro unlock`.
 */
export function rawUrl(e: TemplateEntry, ref: string): string {
  if (e.visibility === "private") {
    return `${hubUrl()}/api/t/@${e.owner}/${e.name}/raw?ref=${encodeURIComponent(ref)}`;
  }
  return `https://raw.githubusercontent.com/${e.owner}/${e.repo}/${ref}/${e.path}`;
}

/** The ref to put in commands: nothing for the default branch, otherwise #branch. */
export function refSuffix(e: TemplateEntry, b: BranchInfo, pinned: boolean): string {
  if (pinned) return `#${shortSha(b.commitSha)}`;
  return b.branch === e.defaultBranch ? "" : `#${b.branch}`;
}

export function createCommand(e: TemplateEntry, b: BranchInfo, pinned: boolean): string {
  return `npx -y skelpro create my-app @${e.owner}/${e.name}${refSuffix(e, b, pinned)}`;
}

export function githubFileUrl(e: TemplateEntry, ref: string): string {
  return `https://github.com/${e.owner}/${e.repo}/blob/${ref}/${e.path}`;
}

export function timeAgo(iso: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  const units: [number, string][] = [
    [60 * 60 * 24 * 365, "year"],
    [60 * 60 * 24 * 30, "month"],
    [60 * 60 * 24, "day"],
    [60 * 60, "hour"],
    [60, "minute"],
  ];
  for (const [secs, label] of units) {
    const n = Math.floor(s / secs);
    if (n >= 1) return `${n} ${label}${n > 1 ? "s" : ""} ago`;
  }
  return "just now";
}

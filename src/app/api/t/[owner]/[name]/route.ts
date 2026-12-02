import { NextResponse, type NextRequest } from "next/server";
import { hub, resolveRef } from "@/lib/store";
import { rawUrl, siteUrl } from "@/lib/urls";

/** GET /api/t/@owner/name?ref=<branch|sha> : metadata and the commit SHA to pin to. */
export async function GET(req: NextRequest, ctx: { params: Promise<{ owner: string; name: string }> }) {
  const { owner, name } = await ctx.params;
  const entry = await hub.get(decodeURIComponent(owner).replace(/^@/, ""), name);
  if (!entry) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const ref = req.nextUrl.searchParams.get("ref");
  const b = resolveRef(entry, ref);
  if (!b) return NextResponse.json({ error: "unknown_ref", branches: entry.branches.map((x) => x.branch) }, { status: 404 });

  return NextResponse.json({
    ref: `@${entry.owner}/${entry.name}`,
    owner: entry.owner,
    name: entry.name,
    visibility: entry.visibility,
    repo: entry.repo,
    path: entry.path,
    branch: b.branch,
    sha: b.commitSha,
    // Private templates are listed but locked: no details until unlocked.
    ...(entry.visibility === "public"
      ? { description: b.description, version: b.version ?? null, variables: b.variables, agents: b.agentsPresent }
      : { locked: true }),
    branches: entry.branches.map((x) => ({ branch: x.branch, sha: x.commitSha })),
    siteUrl: siteUrl(entry),
    branchUrl: rawUrl(entry, b.branch),
    pinnedUrl: rawUrl(entry, b.commitSha),
  });
}

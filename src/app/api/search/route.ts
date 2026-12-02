import { NextResponse, type NextRequest } from "next/server";
import { searchTemplates } from "@/lib/store";
import { rawUrl, siteUrl } from "@/lib/urls";

/** GET /api/search?q= : public templates only. Used by `skelpro search` and the MCP search_hub tool. */
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").slice(0, 200);
  const results = await searchTemplates(q, 25);
  return NextResponse.json({
    query: q,
    results: results.map((e) => {
      const b = e.branches[0];
      return {
        ref: `@${e.owner}/${e.name}`,
        owner: e.owner,
        name: e.name,
        description: b.description,
        version: b.version ?? null,
        sha: b.commitSha,
        branches: e.branches.map((x) => x.branch),
        variables: b.variables,
        agents: b.agentsPresent,
        siteUrl: siteUrl(e),
        rawUrl: rawUrl(e, b.commitSha),
      };
    }),
    note: "Community content. Review a template before using it.",
  });
}

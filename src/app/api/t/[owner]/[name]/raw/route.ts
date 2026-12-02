import { NextResponse } from "next/server";

/**
 * GET /api/t/@owner/name/raw?ref= with an X-Skelpro-Passcode header.
 * Serves private templates after a scrypt check against skeletons.json,
 * rate limited per IP and template. Comes with private templates (build step 4).
 */
export async function GET() {
  return NextResponse.json(
    { error: "not_implemented", message: "Private templates are not available yet." },
    { status: 501 },
  );
}

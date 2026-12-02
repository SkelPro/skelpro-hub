import type { NextConfig } from "next";

const config: NextConfig = {
  // Public profile and template URLs are /@owner and /@owner/name.
  // A folder can't start with "@" in the App Router (that means a parallel
  // route), so the pages live under /u and these rewrites map to them.
  async rewrites() {
    return [
      { source: "/@:owner", destination: "/u/:owner" },
      { source: "/@:owner/:name", destination: "/u/:owner/:name" },
    ];
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "avatars.githubusercontent.com" }],
  },
  // The demo index reads data/seed at runtime; make sure it ships with the server build.
  outputFileTracingIncludes: { "/**": ["./data/seed/**/*"] },
};

export default config;

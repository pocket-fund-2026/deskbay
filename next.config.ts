import type { NextConfig } from "next";

import merged from "./data/merged-slugs.json";

const nextConfig: NextConfig = {
  // Duplicate cafe listings merged into one page (see lib/cafes.ts MERGED_SLUGS).
  async redirects() {
    return [
      ...Object.entries(merged).map(([from, to]) => ({
        source: `/mumbai/${from}`,
        destination: `/mumbai/${to}`,
        permanent: true,
      })),
      // Removed 2026-12-15: the first is a Pune outlet, the second is reported closed since 2002.
      ...["irani-cafe-wtc-cuffe-parade", "wayside-inn-kala-ghoda"].map((slug) => ({
        source: `/mumbai/${slug}`,
        destination: "/mumbai",
        permanent: true,
      })),
    ];
  },
  // Separate Markdown URL per page (<path>.md); same renderer as Accept: text/markdown.
  async rewrites() {
    return [
      { source: "/index.md", destination: "/api/markdown" },
      { source: "/:path(.+)\\.md", destination: "/api/markdown/:path" },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "www.subko.coffee" },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Markdown/HTML negotiation (see proxy.ts) varies by Accept.
          { key: "Vary", value: "Accept" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          // geolocation=() with an empty allowlist disables the API even for
          // this origin — it was silently breaking "Near me" on /mumbai,
          // which calls navigator.geolocation itself. (self) keeps camera
          // and microphone off (this site never asks for either) while
          // letting the one feature that actually needs geolocation work.
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
        ],
      },
    ];
  },
};

export default nextConfig;

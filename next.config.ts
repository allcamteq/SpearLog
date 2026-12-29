import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A stray lockfile in a parent directory (e.g. the user's home dir) can make
  // Turbopack infer the wrong workspace root and break route resolution.
  // Pin it explicitly to this project.
  turbopack: {
    root: path.join(__dirname),
  },
  // geo-tz locates its data file relative to its own module path at runtime;
  // bundling it breaks that lookup, so keep it as a plain Node `require`.
  serverExternalPackages: ["geo-tz"],
  // Baseline browser hardening for every response. HSTS is already added by
  // Vercel. There is deliberately no Content-Security-Policy yet: the map loads
  // tiles from third-party hosts and Next inlines scripts, so a policy needs
  // nonces and testing against every page rather than a guess here.
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          // Nothing embeds SpearLog in a frame, so refuse all framing (clickjacking).
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Session and mark URLs carry ids; don't leak full paths to other sites.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), payment=()" },
        ],
      },
    ];
  },
};

export default nextConfig;

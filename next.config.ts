import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * Allow HMR / dev resources when the app is opened via LAN IP or 127.0.0.1
   * (Next 16+ blocks cross-origin dev assets by default).
   */
  allowedDevOrigins: ["127.0.0.1", "192.168.1.192"],
  /** Smaller dev/client graphs for packages that ship deep export trees */
  experimental: {
    optimizePackageImports: ["framer-motion"],
  },
  /**
   * Dev-only: discourage caching Turbopack chunks so the browser does not keep a stale
   * `layout-router` factory (Next error: "module factory is not available").
   */
  async headers() {
    if (process.env.NODE_ENV !== "development") {
      return [];
    }
    return [
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate, max-age=0",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

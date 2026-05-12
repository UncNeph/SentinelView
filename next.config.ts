import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /** Allow HMR / dev resources when the app is opened via 127.0.0.1 while dev binds as localhost (Next 16+). */
  allowedDevOrigins: ["127.0.0.1"],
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

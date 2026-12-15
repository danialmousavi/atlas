import type { NextConfig } from "next";
import { atlasApiPath } from "./config/api";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  /** Forward versioned API calls when the deployment has no upstream gateway. */
  async rewrites() {
    const origin = process.env.ATLAS_ORIGIN;
    if (!origin) return [];

    const upstream = new URL(origin);
    if (
      !["http:", "https:"].includes(upstream.protocol) ||
      upstream.href !== upstream.origin + "/"
    ) {
      throw new Error("ATLAS_ORIGIN must be an HTTP(S) origin without a path or credentials.");
    }

    return [
      {
        source: `${atlasApiPath}/:path+`,
        destination: `${upstream.origin}${atlasApiPath}/:path+/`,
      },
    ];
  },
};

export default nextConfig;

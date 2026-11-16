import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Profile photos may be up to 5 MB (PROJ-4 AC-11); the default limit for Server Actions is 1 MB.
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;

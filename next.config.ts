import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // "Wissen & Insights" is now "Insights" (PROJ-9); old links and bookmarks still arrive.
  async redirects() {
    return [
      { source: "/wissen", destination: "/insights", permanent: true },
      { source: "/wissen/:pfad*", destination: "/insights/:pfad*", permanent: true },
    ]
  },
  experimental: {
    // Profile photos may be up to 5 MB (PROJ-4 AC-11); the default limit for Server Actions is 1 MB.
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;

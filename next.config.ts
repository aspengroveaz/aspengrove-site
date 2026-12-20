import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    serverActions: {
      // Unit photos are resized in the browser before upload, so 4 MB is plenty
      // and stays under Vercel's 4.5 MB request limit.
      bodySizeLimit: "4mb",
    },
  },
  async redirects() {
    // Short, typeable links for each marketing channel. Print /qr on the banner,
    // use the others in ad and listing posts so every lead is tagged by source.
    return [
      { source: "/qr", destination: "/go/banner", permanent: false },
      { source: "/fb", destination: "/go/facebook", permanent: false },
      { source: "/z", destination: "/go/zillow", permanent: false },
      { source: "/cl", destination: "/go/craigslist", permanent: false },
    ];
  },
};

export default nextConfig;

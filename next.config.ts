import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ffmpeg-static and fluent-ffmpeg ship native binaries / dynamic require()s
  // that Next.js will mangle if it tries to bundle them. Keep them external.
  serverExternalPackages: ["ffmpeg-static", "fluent-ffmpeg"],

  // Hard guarantee that the demo videos in public/storage and the property
  // JSON in data/ are NOT bundled into the serverless function trace. On
  // Vercel, /public is served from the CDN — function bundles never need
  // to read those files. (Without this, NFT's worst-case fallback can grab
  // the whole project root and blow the 250 MB per-function size cap.)
  outputFileTracingExcludes: {
    "*": [
      "public/storage/**/*",
      "public/storage/**",
      "data/**/*",
      "data/**",
      "node_modules/ffmpeg-static/**",
      "node_modules/@ffmpeg-installer/**",
    ],
  },
};

export default nextConfig;

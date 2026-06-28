import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ffmpeg-static and fluent-ffmpeg ship native binaries / dynamic require()s
  // that Next.js will mangle if it tries to bundle them. Keep them external.
  serverExternalPackages: ["ffmpeg-static", "fluent-ffmpeg"],

  // Keep the 159 MB of demo videos in public/storage OUT of the serverless
  // function bundles — Vercel serves /public from its CDN, so functions never
  // need those bytes, and without this excludes the worst-case NFT fallback
  // can grab the whole project root and blow the 250 MB per-function cap.
  //
  // NOTE on data/: we DO need lib/db.ts to read data/properties/*.json at
  // request time on the server (home, dashboard, property pages all rely on
  // it). So data/ stays in the bundle. Forcing an explicit include here too
  // because the Turbopack tracer wasn't picking the JSONs up automatically.
  outputFileTracingExcludes: {
    "*": [
      "public/storage/**/*",
      "public/storage/**",
      "node_modules/ffmpeg-static/**",
      "node_modules/@ffmpeg-installer/**",
    ],
  },
  outputFileTracingIncludes: {
    "*": ["data/**/*"],
  },
};

export default nextConfig;

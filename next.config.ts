import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Pin Turbopack root to this app (avoids picking ~/package-lock.json as monorepo root). */
const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  turbopack: {
    root: projectRoot,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '12mb',
    },
    staleTimes: {
      dynamic: 0,
      static: 180,
    },
  },
};

export default nextConfig;

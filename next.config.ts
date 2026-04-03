import type { NextConfig } from "next";
import path from "path";
import { loadEnvConfig } from "@next/env";

const appDir = process.cwd();
const repoRoot = path.resolve(appDir, "..");
// Parent first (e.g. karbonAssign/.env.local), then app dir — app overrides if both exist.
loadEnvConfig(repoRoot);
loadEnvConfig(appDir);

const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;

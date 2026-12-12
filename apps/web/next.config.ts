import { resolve } from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  outputFileTracingRoot: resolve(__dirname, "../.."),
  trailingSlash: true,
  experimental: { globalNotFound: true },
};

export default nextConfig;

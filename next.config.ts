import type { NextConfig } from "next";

/**
 * Vortigate platform configuration.
 *
 * - Sandbox/preview builds use output "standalone".
 * - GitHub Pages builds set NEXT_PUBLIC_OUTPUT=export to produce a fully
 *   static ./out folder (see docs/deployment-guide/README.md).
 * - NEXT_PUBLIC_BASE_PATH is required for project-page URLs such as
 *   https://<user>.github.io/<repo>/.
 */
const isStaticExport = process.env.NEXT_PUBLIC_OUTPUT === "export";

const nextConfig: NextConfig = {
  ...(isStaticExport ? { output: "export" as const } : { output: "standalone" as const }),
  trailingSlash: true,
  images: { unoptimized: true },
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
};

export default nextConfig;

import type { NextConfig } from "next";

// Only applied in CI when building for GitHub Pages (set by the deploy
// workflow) so `pnpm dev`/local `pnpm build` keep working at the root path.
const isGithubPages = process.env.GITHUB_PAGES === "true";
const repoName = "Punto-de-Venta-Demo-2";

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  ...(isGithubPages && {
    basePath: `/${repoName}`,
    assetPrefix: `/${repoName}/`,
  }),
};

export default nextConfig;

import type { NextConfig } from "next";

// Hosted on GitHub Pages as a project site at
// https://<user>.github.io/moving-capture/ — so the app is served under a
// sub-path. `output: 'export'` produces a fully static site (no server), which
// is all this capture-only app needs.
const repoBasePath = "/moving-capture";

const nextConfig: NextConfig = {
  output: "export",
  basePath: repoBasePath,
  assetPrefix: repoBasePath,
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;

import type { NextConfig } from "next";

// GitHub Pages serves project sites from /<repo>/, so the export needs a
// matching base path. Local dev and other hosts stay at the root.
const basePath =
  process.env.GITHUB_PAGES === "true" ? "/course-graph" : undefined;

const nextConfig: NextConfig = {
  // Fully static: plans live in the URL and localStorage, so there is no server.
  output: "export",
  basePath,
  trailingSlash: true,
  devIndicators: false,
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;

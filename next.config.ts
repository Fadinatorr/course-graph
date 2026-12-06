import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static: plans live in the URL and localStorage, so there is no server.
  output: "export",
  devIndicators: false,
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;

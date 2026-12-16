import type { NextConfig } from "next";

/**
 * STATIC_EXPORT=1 builds a static copy of the prototype for GitHub Pages
 * (served from /fth). The normal build is unchanged.
 */
const isExport = process.env.STATIC_EXPORT === "1";
const basePath = process.env.PAGES_BASE_PATH ?? "/fth";

const nextConfig: NextConfig = isExport
  ? { output: "export", basePath, trailingSlash: true, images: { unoptimized: true } }
  : {};

export default nextConfig;

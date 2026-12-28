import type { NextConfig } from "next";

// Static export: `next build` writes plain files to /out, which any host can serve.
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};
export default config;

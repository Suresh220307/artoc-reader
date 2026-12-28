import type { NextConfig } from "next";

// Static export: `npm run build` writes the whole website (every chapter page too)
// into the `out/` folder. The site has no server and no external connections.
const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;

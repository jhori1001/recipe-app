import type { NextConfig } from "next";

/**
 * 静的ホスティング（GitHub Pages / Cloudflare Pages / Netlify 等）向けに
 * `next build` で out/ ディレクトリへ静的書き出しする。
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;

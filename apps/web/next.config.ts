import type { NextConfig } from "next";

const demo = process.env.NEXT_PUBLIC_DEMO === "true";
const nextConfig: NextConfig = demo ? { output: "export", basePath: "/DotStudy/demo", trailingSlash: true, images: { unoptimized: true } } : {};
export default nextConfig;

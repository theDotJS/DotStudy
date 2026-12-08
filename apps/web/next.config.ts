import type { NextConfig } from "next";

const demo = process.env.NEXT_PUBLIC_DEMO === "true";
const estatico = process.env.NEXT_PUBLIC_ESTATICO === "true";
const nextConfig: NextConfig = demo || estatico ? { output: "export", basePath: demo ? "/DotStudy/demo" : "/DotStudy/app", trailingSlash: true, images: { unoptimized: true } } : {};
export default nextConfig;

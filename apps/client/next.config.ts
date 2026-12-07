import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  images: {
    // Serve images as uploaded: resizing in the Worker blows the free plan's 10 ms CPU limit (Error 1102).
    unoptimized: true,
  },
};

export default nextConfig;

initOpenNextCloudflareForDev();

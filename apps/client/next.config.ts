import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const mediaBaseUrl = process.env.MEDIA_BASE_URL;

const nextConfig: NextConfig = {
  images: {
    // Serve images as uploaded: resizing in the Worker blows the free plan's 10 ms CPU limit (Error 1102).
    unoptimized: true,
    // Uploaded images come only from the R2 media bucket.
    remotePatterns: mediaBaseUrl ? [new URL(`${mediaBaseUrl.replace(/\/$/, "")}/**`)] : [],
  },
};

export default nextConfig;

initOpenNextCloudflareForDev();

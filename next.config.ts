import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "joqybatuexkomyddvvyw.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        // Allow any external URL for avatar_url
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;

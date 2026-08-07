import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  async redirects() {
    return [
      {
        source: "/projects/:id/summary",
        destination: "/projects/summary/:id",
        permanent: false,
      },
      {
        source: "/estimate",
        destination: "/projects/new?intent=estimate",
        permanent: false,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;

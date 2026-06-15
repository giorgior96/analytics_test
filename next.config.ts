import type { NextConfig } from "next";

const proxyTarget = (
  process.env.BOATS_API_PROXY_TARGET || "https://batoo-api.65-108-208-5.nip.io"
).replace(/\/$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/boats-api/:path*",
        destination: `${proxyTarget}/:path*`,
      },
    ];
  },
};

export default nextConfig;

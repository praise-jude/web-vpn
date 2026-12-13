import type { NextConfig } from "next";

// The API lives with the Royal-VPN service on Royalman Cloud. Requests to /api are passed on to it.
const API_ORIGIN = process.env.NEXT_PUBLIC_API_ORIGIN || "https://vpn.royalmancloud.com";

const nextConfig: NextConfig = {
  devIndicators: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${API_ORIGIN}/api/:path*` },
      { source: "/app-release", destination: "https://royalmancloud.com/api/apps/royal-vpn/latest" },
    ];
  },
};

export default nextConfig;

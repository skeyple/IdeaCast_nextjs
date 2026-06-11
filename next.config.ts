import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  sassOptions: {
    additionalData: `@use "@/styles/variables" as *;`,
  },

  allowedDevOrigins: ["10.175.161.53"],
  compress: true,
  poweredByHeader: false,

  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60,
  },

  reactStrictMode: true,
  experimental: { optimizeCss: true, },
  productionBrowserSourceMaps: false,
  output: "standalone",

  turbopack: {
    rules: {
      "*.png": {
        as: "*.webp",
        loaders: ["./loaders/webp-loader.js"],
      },
      "*.svg": {
        as: "*.webp",
        loaders: ["./loaders/webp-loader.js"],
      },
    },
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          ...(isProd
            ? [
              {
                key: "Strict-Transport-Security",
                value: "max-age=31536000; includeSubDomains; preload",
              },
            ]
            : []),
        ],
      },
    ];
  },
};

export default nextConfig;
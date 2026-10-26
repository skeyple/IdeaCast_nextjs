import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  // Корень задан явно, иначе Next цепляется за package-lock.json в родительской папке
  turbopack: { root: __dirname },
  // Переменные и миксины подключаются во все SCSS-файлы автоматически
  sassOptions: {
    additionalData: `@use "@/styles/variables" as *;`,
  },
  // Продакшн — статический экспорт в out/: index.html и ассеты отдаёт Express (server/index.js)
  ...(isProd ? { output: "export" as const } : {}),
  images: { unoptimized: true },
  productionBrowserSourceMaps: false,
  // В dev браузер ходит на /api/* того же origin — так куки сессии работают без CORS
  ...(isProd
    ? {}
    : {
        async rewrites() {
          return [{ source: "/api/:path*", destination: `${process.env.API_URL ?? "http://127.0.0.1:4000"}/api/:path*` }];
        },
      }),
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;

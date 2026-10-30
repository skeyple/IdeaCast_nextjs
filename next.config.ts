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
          return {
            // Как и на сервере: любой /u/:id и /podcasts/:id отдаёт страницу-заготовку с id = 0, настоящий id берётся из адреса
            beforeFiles: [
              { source: "/u/:id(\\d+)", destination: "/u/0" },
              { source: "/podcasts/:id(\\d+)", destination: "/podcasts/0" },
              { source: "/podcasts/:id(\\d+)/edit", destination: "/podcasts/0/edit" },
            ],
            afterFiles: [{ source: "/api/:path*", destination: `${process.env.API_URL ?? "http://127.0.0.1:4000"}/api/:path*` }],
            fallback: [],
          };
        },
      }),
  // Dev-ресурсы Next отдаёт только разрешённым хостам; без этого на 127.0.0.1 не гидратируется JS
  allowedDevOrigins: ["127.0.0.1"],
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;

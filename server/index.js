import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { prisma } from "./db.js";
import { attachUser, purgeSessions, requireXhr } from "./auth.js";
import authRouter from "./routes/auth.js";
import podcastsRouter from "./routes/podcasts.js";
import yandexRouter from "./routes/yandex.js";
import vkRouter from "./routes/vk.js";
import usersRouter from "./routes/users.js";
import meRouter from "./routes/me.js";

const PORT = Number(process.env.PORT ?? 4000);

const app = express();
app.disable("x-powered-by");
// Перед сервером стоит прокси Next, поэтому настоящий IP берём из X-Forwarded-For
app.set("trust proxy", "loopback");
app.use(express.json({ limit: "200kb" }));
app.use((_req, res, next) => {
  res.set("X-Content-Type-Options", "nosniff");
  next();
});

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api", requireXhr, attachUser);
// Цифры для главной: авторы с опубликованными выпусками и сами выпуски
app.get("/api/stats", async (_req, res) => {
  const where = { status: "published" };
  const [episodes, creators] = await Promise.all([
    prisma.podcast.count({ where }),
    prisma.podcast.findMany({ where: { ...where, userId: { not: null } }, distinct: ["userId"], select: { userId: true } }),
  ]);
  res.json({ creators: creators.length, episodes });
});
app.use("/api/auth/yandex", yandexRouter);
app.use("/api/auth/vk", vkRouter);
app.use("/api/auth", authRouter);
app.use("/api/podcasts", podcastsRouter);
app.use("/api/me", meRouter);
app.use("/api/users", usersRouter);

app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));

// ---------- фронтенд: статическая сборка Next (npm run build → out/) ----------

const STATIC_DIR = path.resolve(process.env.STATIC_DIR ?? path.join(path.dirname(fileURLToPath(import.meta.url)), "../out"));
const page = (name) => path.join(STATIC_DIR, name);

// Страницы с id в адресе собраны один раз с заглушкой, настоящий id берёт из URL браузер
const DYNAMIC_PAGES = [
  [/^\/podcasts\/\d+\/edit$/, "podcasts/0/edit.html"],
  [/^\/podcasts\/\d+$/, "podcasts/0.html"],
  [/^\/u\/\d+$/, "u/0.html"],
];

if (existsSync(STATIC_DIR)) {
  // Файлы из _next/static имеют хеш в имени, поэтому кэшируются навсегда; HTML — всегда свежий
  app.use(
    "/_next/static",
    express.static(path.join(STATIC_DIR, "_next/static"), { immutable: true, maxAge: "1y", fallthrough: false }),
  );
  app.use(express.static(STATIC_DIR, { index: false, redirect: false, extensions: false, maxAge: "1h" }));

  app.get(/.*/, (req, res, next) => {
    const url = req.path.replace(/\/+$/, "") || "/";
    const dynamic = DYNAMIC_PAGES.find(([re]) => re.test(url));
    const candidates = [dynamic?.[1], url === "/" ? "index.html" : `${url.slice(1)}.html`].filter(Boolean);
    const file = candidates.find((c) => existsSync(page(c)));
    if (!file) return next();
    res.set("Cache-Control", "no-cache");
    res.sendFile(page(file));
  });

  app.use((_req, res) => {
    res.status(404).set("Cache-Control", "no-cache").sendFile(page("404.html"));
  });
}

app.use((err, _req, res, _next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON" });
  if (err.type === "entity.too.large") return res.status(413).json({ error: "Request body is too large" });
  if (!err.status) console.error(err);
  res.status(err.status ?? 500).json({
    error: err.status ? err.message : "Internal server error",
    ...(err.fields ? { fields: err.fields } : {}),
  });
});

// Раз в час чистим просроченные сессии
const purge = () => purgeSessions().catch((e) => console.error("Session cleanup failed:", e.message));
purge();
setInterval(purge, 3600 * 1000).unref();

const HOST = process.env.HOST ?? "127.0.0.1";
app.listen(PORT, HOST, () => console.log(`IdeaCast: http://${HOST}:${PORT}`));

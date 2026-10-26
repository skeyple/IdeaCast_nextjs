import { Router } from "express";
import { prisma } from "../db.js";
import { HttpError } from "../auth.js";
import { listPodcasts } from "./podcasts.js";
import { userWords } from "../words.js";

const router = Router();

// Разделы стены: ключ, поле с настройкой видимости
const SECTIONS = [
  { key: "episodes", flag: "showEpisodes" },
  { key: "saved", flag: "showSaved" },
  { key: "liked", flag: "showLiked" },
  { key: "words", flag: "showWords" },
];

const load = (req, key, user) => {
  const own = req.user?.id === user.id;
  // На стену попадают только опубликованные выпуски; личные списки видны только если человек их открыл
  if (key === "episodes") return listPodcasts(req, { status: "published", userId: user.id });
  if (key === "saved") return listPodcasts(req, { status: "published", saves: { some: { userId: user.id } } });
  if (key === "liked") return listPodcasts(req, { status: "published", likes: { some: { userId: user.id } } });
  return userWords(user.id, own ? user.id : null);
};

// Публичная страница пользователя. Скрытые разделы не отдаём вообще: прятать только на фронте нельзя
router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const user = Number.isInteger(id) && id > 0 ? await prisma.user.findUnique({ where: { id } }) : null;
  if (!user) throw new HttpError(404, "User not found");
  const own = req.user?.id === user.id;

  const sections = await Promise.all(
    SECTIONS.filter((s) => own || (user.wallPublic && user[s.flag])).map(async (s) => ({
      key: s.key,
      // Для владельца помечаем, что видят остальные
      visible: user.wallPublic && user[s.flag],
      items: await load(req, s.key, user),
    })),
  );

  res.json({
    user: { id: user.id, name: user.name, university: user.university, bio: user.bio, joined: user.createdAt.toISOString() },
    own,
    wallEnabled: user.wallPublic,
    sections,
  });
});

export default router;

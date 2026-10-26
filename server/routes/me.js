import { Router } from "express";
import { prisma } from "../db.js";
import { HttpError, requireUser } from "../auth.js";
import { listPodcasts } from "./podcasts.js";
import { userWords } from "../words.js";

const router = Router();
router.use(requireUser);

// Мои выпуски, включая черновики и те, что на модерации
router.get("/podcasts", async (req, res) => res.json(await listPodcasts(req, { userId: req.user.id })));

// Сохранённые выпуски
router.get("/saved", async (req, res) =>
  res.json(await listPodcasts(req, { status: "published", saves: { some: { userId: req.user.id } } })),
);

// Выпуски, которым пользователь поставил лайк
router.get("/liked", async (req, res) =>
  res.json(await listPodcasts(req, { status: "published", likes: { some: { userId: req.user.id } } })),
);

// Слова, которые пользователь добавил в личный словарь, и выпуски, где они встречаются
router.get("/words", async (req, res) => res.json(await userWords(req.user.id, req.user.id)));

// Настройки профиля и стены: ключ запроса → поле в базе
const FLAGS = { wallPublic: "wallPublic", episodes: "showEpisodes", saved: "showSaved", liked: "showLiked", words: "showWords" };

router.get("/settings", async (req, res) => {
  const u = await prisma.user.findUniqueOrThrow({ where: { id: req.user.id } });
  res.json({
    name: u.name,
    university: u.university,
    bio: u.bio,
    ...Object.fromEntries(Object.entries(FLAGS).map(([k, col]) => [k, u[col]])),
  });
});

router.patch("/settings", async (req, res) => {
  const data = {};
  for (const [key, col] of Object.entries(FLAGS)) {
    if (req.body?.[key] === undefined) continue;
    if (typeof req.body[key] !== "boolean") throw new HttpError(400, `${key} must be true or false`);
    data[col] = req.body[key];
  }
  if (Object.keys(data).length) await prisma.user.update({ where: { id: req.user.id }, data });
  res.json({ ok: true });
});

const checkWord = async (raw) => {
  const vocab = await prisma.vocab.findUnique({ where: { word: String(raw).toLowerCase() } });
  if (!vocab) throw new HttpError(404, "Word not found");
  return vocab.word;
};

router.put("/words/:word", async (req, res) => {
  const word = await checkWord(req.params.word);
  await prisma.userWord.createMany({ data: [{ userId: req.user.id, word }], skipDuplicates: true });
  res.json({ ok: true });
});

router.delete("/words/:word", async (req, res) => {
  await prisma.userWord.deleteMany({ where: { userId: req.user.id, word: String(req.params.word).toLowerCase() } });
  res.json({ ok: true });
});

export default router;

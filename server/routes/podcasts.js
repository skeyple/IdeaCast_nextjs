import { createWriteStream } from "node:fs";
import { rm } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { Router } from "express";
import { UPLOAD_DIR, prisma } from "../db.js";
import { HttpError, requireUser } from "../auth.js";

const router = Router();

export const LEVELS = ["A2", "B1", "B2", "C1"];
export const TOPICS = ["Study", "Career", "Life", "Tech", "Creative"];
const TONES = ["tomato", "mint", "lilac", "sun", "pink", "coral", "wine", "ink"];
const SORTS = {
  new: [{ publishedAt: "desc" }, { id: "desc" }],
  popular: [{ plays: "desc" }, { id: "asc" }],
  liked: [{ likes: { _count: "desc" } }, { id: "asc" }],
};
const MAX_AUDIO = 60 * 1024 * 1024;
const AUTO_PUBLISH = (process.env.AUTO_PUBLISH ?? "true") !== "false";

// ---------- выборки ----------

const uid = (req) => req.user?.id ?? null;

// Счётчик лайков и отметки «лайкнул / сохранил» текущего пользователя (для гостя — пустые списки)
const withViewer = (req) => ({
  _count: { select: { likes: true } },
  likes: { where: { userId: uid(req) ?? -1 }, select: { userId: true } },
  saves: { where: { userId: uid(req) ?? -1 }, select: { userId: true } },
});

export const toApi = (r, viewerId) => ({
  id: r.id,
  title: r.title,
  description: r.description,
  author: r.author,
  authorId: r.userId,
  university: r.university,
  level: r.level,
  topic: r.topic,
  tone: r.tone,
  seconds: r.seconds,
  likes: r._count.likes,
  plays: r.plays,
  date: (r.publishedAt ?? r.createdAt).toISOString(),
  hasAudio: !!r.audioFile,
  // Адрес обложки; ?v= меняется при замене файла, чтобы браузер не держал старую
  cover: r.coverFile ? `/api/podcasts/${r.id}/cover?v=${encodeURIComponent(r.coverFile)}` : null,
  status: r.status,
  liked: r.likes.length > 0,
  saved: r.saves.length > 0,
  mine: r.userId != null && r.userId === viewerId,
});

export const listPodcasts = async (req, where = {}, orderBy = SORTS.new) => {
  const rows = await prisma.podcast.findMany({ where, orderBy, include: withViewer(req) });
  return rows.map((r) => toApi(r, uid(req)));
};

// Выпуск виден всем, если он опубликован, и только автору — пока черновик или на модерации
const findVisible = async (req, id) => {
  const row = await prisma.podcast.findUnique({ where: { id }, include: withViewer(req) });
  const mine = !!row && row.userId != null && row.userId === uid(req);
  if (!row || (row.status !== "published" && !mine)) throw new HttpError(404, "Podcast not found");
  return { ...row, mine };
};

const findOwned = async (req, id) => {
  const row = await findVisible(req, id);
  if (!row.mine) throw new HttpError(403, "This is not your episode");
  return row;
};

// Ответ API по id: выпуск перечитывается, чтобы счётчики и отметки были свежими
const respond = async (req, id) => toApi(await findVisible(req, id), uid(req));

router.param("id", (req, _res, next, raw) => {
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(404, "Podcast not found");
  req.pid = id;
  next();
});

// ---------- каталог ----------

router.get("/", async (req, res) => {
  const { search = "", level = "", topic = "", sort = "new" } = req.query;
  if (!(sort in SORTS)) throw new HttpError(400, `sort must be one of: ${Object.keys(SORTS).join(", ")}`);
  if (level && !LEVELS.includes(level)) throw new HttpError(400, "Unknown level");
  if (topic && !TOPICS.includes(topic)) throw new HttpError(400, "Unknown topic");

  // Каждое слово запроса должно встретиться в названии, у автора или в вузе (регистр MySQL не учитывает)
  const words = String(search).trim().split(/\s+/).filter(Boolean).slice(0, 8);
  const where = {
    status: "published",
    ...(level ? { level } : {}),
    ...(topic ? { topic } : {}),
    AND: words.map((w) => ({ OR: [{ title: { contains: w } }, { author: { contains: w } }, { university: { contains: w } }] })),
  };
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 12));
  const skip = Math.max(0, parseInt(req.query.offset) || 0);

  const [total, rows] = await Promise.all([
    prisma.podcast.count({ where }),
    prisma.podcast.findMany({ where, orderBy: SORTS[sort], take: limit, skip, include: withViewer(req) }),
  ]);
  res.json({ total, items: rows.map((r) => toApi(r, uid(req))) });
});

router.get("/:id", async (req, res) => res.json(await respond(req, req.pid)));

router.get("/:id/transcript", async (req, res) => {
  await findVisible(req, req.pid);
  const rows = await prisma.transcriptLine.findMany({ where: { podcastId: req.pid }, orderBy: { idx: "asc" } });
  res.json(rows.map((l) => ({ t: l.t, text: l.text, ru: l.ru, end: l.endT })));
});

// Слово автора выпуска (если он его переопределил) важнее общего словаря
const vocabOf = async (podcastId) => {
  const rows = await prisma.podcastVocab.findMany({ where: { podcastId }, include: { vocab: true } });
  return rows.map((pv) => ({
    word: pv.vocab.word,
    ipa: pv.ipa ?? pv.vocab.ipa,
    definition: pv.definition ?? pv.vocab.definition,
    ru: pv.ru ?? pv.vocab.ru,
  }));
};

router.get("/:id/vocab", async (req, res) => {
  await findVisible(req, req.pid);
  res.json(await vocabOf(req.pid));
});

// Отдаём с поддержкой Range — работает перемотка
router.get("/:id/audio", async (req, res) => {
  const row = await findVisible(req, req.pid);
  if (!row.audioFile) throw new HttpError(404, "Audio not found");
  res.sendFile(path.join(UPLOAD_DIR, row.audioFile), { headers: { "Cache-Control": "public, max-age=3600" } });
});

// ---------- реакции ----------

const reaction = (model) => ({
  put: async (req, res) => {
    await findVisible(req, req.pid);
    await prisma[model].createMany({ data: [{ userId: req.user.id, podcastId: req.pid }], skipDuplicates: true });
    res.json(await respond(req, req.pid));
  },
  del: async (req, res) => {
    await prisma[model].deleteMany({ where: { userId: req.user.id, podcastId: req.pid } });
    res.json(await respond(req, req.pid));
  },
});

const like = reaction("like");
const save = reaction("saved");
router.put("/:id/like", requireUser, like.put);
router.delete("/:id/like", requireUser, like.del);
router.put("/:id/save", requireUser, save.put);
router.delete("/:id/save", requireUser, save.del);

router.post("/:id/play", async (req, res) => {
  const row = await findVisible(req, req.pid);
  if (row.status !== "published") return res.json({ plays: row.plays });
  const { plays } = await prisma.podcast.update({ where: { id: req.pid }, data: { plays: { increment: 1 } }, select: { plays: true } });
  res.json({ plays });
});

// ---------- загрузка выпуска ----------

const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

const parseMeta = (body, partial = false) => {
  const out = {};
  const fields = {};
  const has = (k) => !partial || body?.[k] !== undefined;
  if (has("title")) {
    out.title = str(body?.title, 120);
    if (out.title.length < 3) fields.title = "Add a title (at least 3 characters)";
  }
  if (has("description")) out.description = str(body?.description, 2000);
  if (has("level")) {
    out.level = body?.level;
    if (!LEVELS.includes(out.level)) fields.level = "Choose a level";
  }
  if (has("topic")) {
    out.topic = body?.topic;
    if (!TOPICS.includes(out.topic)) fields.topic = "Choose a topic";
  }
  if (has("tone")) {
    out.tone = body?.tone ?? "tomato";
    if (!TONES.includes(out.tone)) fields.tone = "Unknown cover";
  }
  if (has("seconds")) {
    out.seconds = Math.round(Number(body?.seconds));
    if (!(out.seconds >= 1 && out.seconds <= 6 * 3600)) fields.seconds = "Audio length is missing";
  }
  if (Object.keys(fields).length) throw Object.assign(new HttpError(400, "Please check the form"), { fields });
  return out;
};

// Текст без таймкодов: режем на предложения
const splitSentences = (text) =>
  text
    .split(/\n+/)
    .flatMap((p) => p.split(/(?<=[.!?])\s+/))
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, 2000);

// Строки с таймкодами: «[00:00-00:06] текст». Время — мм:сс или ч:мм:сс
const TIME = "(?:(\\d{1,2}):)?(\\d{1,3}):(\\d{2})";
const MARK_RE = new RegExp(`^\\s*\\[\\s*${TIME}\\s*[-–—]\\s*${TIME}\\s*\\]\\s*(.*)$`);
const toSeconds = (h, m, s) => Number(h ?? 0) * 3600 + Number(m) * 60 + Number(s);

const fieldError = (name, message) => Object.assign(new HttpError(400, "Please check the form"), { fields: { [name]: message } });

// Возвращает null, если в тексте нет таймкодов, иначе массив { t, end, text }
const parseTimed = (text, seconds) => {
  const rows = text.split(/\r?\n/).filter((l) => l.trim());
  if (!rows.some((l) => MARK_RE.test(l))) return null;
  const out = [];
  for (const row of rows) {
    const m = MARK_RE.exec(row);
    if (m) {
      const t = toSeconds(m[1], m[2], m[3]);
      const end = toSeconds(m[4], m[5], m[6]);
      if (end <= t) throw fieldError("transcript", `The end must be later than the start: ${row.trim().slice(0, 30)}`);
      if (out.length && t < out[out.length - 1].t) throw fieldError("transcript", `Timestamps must go in order: ${row.trim().slice(0, 30)}`);
      if (t > seconds) throw fieldError("transcript", `Timestamp ${m[2]}:${m[3]} is after the end of the audio`);
      out.push({ t, end: Math.min(end, seconds), text: m[7].trim() });
    } else if (out.length) {
      out[out.length - 1].text += ` ${row.trim()}`; // продолжение предыдущей фразы
    } else {
      throw fieldError("transcript", "Every line should start with a timestamp like [00:00-00:06]");
    }
  }
  return out.filter((l) => l.text).slice(0, 2000);
};

// Слова, которые автор пометил в выпуске: слово, перевод, определение, транскрипция
const parseVocab = (raw) => {
  if (raw === undefined) return [];
  if (!Array.isArray(raw) || raw.length > 60) throw Object.assign(new HttpError(400, "Please check the form"), { fields: { vocab: "Too many words (up to 60)" } });
  const seen = new Set();
  return raw.flatMap((v) => {
    const word = str(v?.word, 40).toLowerCase();
    if (!word) return []; // пустые строки формы пропускаем
    if (!/^[a-z][a-z' -]*$/.test(word)) throw Object.assign(new HttpError(400, "Please check the form"), { fields: { vocab: `“${word}”: use English letters only` } });
    if (seen.has(word)) return [];
    seen.add(word);
    const ru = str(v?.ru, 100);
    if (!ru) throw Object.assign(new HttpError(400, "Please check the form"), { fields: { vocab: `Add a translation for “${word}”` } });
    return [{ word, ru, definition: str(v?.definition, 300), ipa: str(v?.ipa, 40) }];
  });
};

// Разбирает транскрипт, перевод и слова из тела запроса (одинаково для создания и редактирования)
const buildContent = (body, seconds) => {
  const rawText = typeof body?.transcript === "string" ? body.transcript.slice(0, 100_000) : "";
  const timed = parseTimed(rawText, seconds);
  // Без таймкодов режем на предложения и раскладываем равномерно по длине выпуска
  const lines = timed ?? splitSentences(rawText).map((text, i, all) => ({ t: (i * seconds) / all.length, end: null, text }));
  const rawTranslation = typeof body?.translation === "string" ? body.translation.slice(0, 100_000) : "";
  // С таймкодами перевод пишется по строке на фразу (метки в нём можно не ставить)
  const translated = timed
    ? rawTranslation.split(/\r?\n/).map((l) => l.replace(MARK_RE, "$7").trim()).filter(Boolean)
    : splitSentences(rawTranslation);
  // Перевод кладём построчно: число фраз должно совпасть с оригиналом
  if (translated.length && translated.length !== lines.length) {
    throw fieldError("translation", `The translation has ${translated.length} ${timed ? "lines" : "sentences"}, the transcript has ${lines.length}`);
  }
  return { lines, translated, vocab: parseVocab(body?.vocab) };
};

// Заменяет транскрипт и слова выпуска (вызывать внутри транзакции, tx — её клиент)
const saveContent = async (tx, pid, { lines, translated, vocab }) => {
  await tx.transcriptLine.deleteMany({ where: { podcastId: pid } });
  await tx.podcastVocab.deleteMany({ where: { podcastId: pid } });
  await tx.transcriptLine.createMany({
    data: lines.map((l, i) => ({ podcastId: pid, idx: i, t: l.t, endT: l.end, text: l.text, ru: translated[i] ?? "" })),
  });
  // Общий словарь не перезаписываем: слово, которое там уже есть, остаётся как было
  await tx.vocab.createMany({
    data: vocab.map(({ word, ipa, definition, ru }) => ({ word, ipa, definition, ru })),
    skipDuplicates: true,
  });
  await tx.podcastVocab.createMany({
    data: vocab.map(({ word, ipa, definition, ru }) => ({ podcastId: pid, word, ipa, definition, ru })),
  });
};

router.post("/", requireUser, async (req, res) => {
  // Вуз показывается рядом с автором, поэтому без него выпуск не создаём
  if (!req.user.university) throw new HttpError(403, "Choose your university in your profile first");
  const meta = parseMeta(req.body);
  const content = buildContent(req.body, meta.seconds);
  const { id } = await prisma.$transaction(async (tx) => {
    const created = await tx.podcast.create({
      data: { ...meta, userId: req.user.id, author: req.user.name, university: req.user.university, status: "draft" },
      select: { id: true },
    });
    await saveContent(tx, created.id, content);
    return created;
  });
  res.status(201).json(await respond(req, id));
});

const clock = (t) => {
  const s = Math.round(t);
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(h ? 2 : 2, "0");
  return `${h ? `${h}:` : ""}${mm}:${String(s % 60).padStart(2, "0")}`;
};

// Всё, что нужно форме редактирования: тексты в том же виде, в каком их вводят
router.get("/:id/edit", requireUser, async (req, res) => {
  const row = await findOwned(req, req.pid);
  const lines = await prisma.transcriptLine.findMany({ where: { podcastId: req.pid }, orderBy: { idx: "asc" } });
  const timed = lines.some((l) => l.endT != null);
  res.json({
    podcast: toApi(row, uid(req)),
    transcript: lines.map((l) => (timed && l.endT != null ? `[${clock(l.t)}-${clock(l.endT)}] ${l.text}` : l.text)).join("\n"),
    translation: lines.some((l) => l.ru) ? lines.map((l) => l.ru).join("\n") : "",
    vocab: await vocabOf(req.pid),
  });
});

const AUDIO_TYPES = {
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/wave": "wav",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/m4a": "m4a",
};

// Проверяем не только заголовок, но и первые байты файла
const sniffAudio = (buf) => {
  const head = buf.subarray(0, 12);
  if (head.subarray(0, 3).toString("latin1") === "ID3" || (head[0] === 0xff && (head[1] & 0xe0) === 0xe0)) return "mp3";
  if (head.subarray(0, 4).toString("latin1") === "RIFF" && head.subarray(8, 12).toString("latin1") === "WAVE") return "wav";
  if (head.subarray(4, 8).toString("latin1") === "ftyp") return "m4a";
  return null;
};

const IMAGE_TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_COVER = 5 * 1024 * 1024;

const sniffImage = (buf) => {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP") return "webp";
  return null;
};

// Принимает файл из тела запроса: проверяет заголовок и первые байты, пишет на диск потоком.
// Возвращает имя сохранённого файла.
const receiveFile = async (req, { types, max, maxLabel, sniff, prefix, typeError, sniffError }) => {
  const declared = (req.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  const ext = types[declared];
  if (!ext) throw new HttpError(415, typeError);
  const length = Number(req.get("content-length"));
  if (!length) throw new HttpError(411, "Content-Length is required");
  if (length > max) throw new HttpError(413, `The file is larger than ${maxLabel}`);

  const name = `${prefix}-${randomBytes(6).toString("hex")}.${ext}`;
  const target = path.join(UPLOAD_DIR, name);
  const out = createWriteStream(target);
  let received = 0;
  let checked = false;
  let failure = null;

  await new Promise((resolve) => {
    const fail = (status, message) => {
      failure ??= new HttpError(status, message);
      req.unpipe(out);
      out.destroy();
      resolve();
    };
    req.on("data", (chunk) => {
      received += chunk.length;
      if (!checked) {
        checked = true;
        if (sniff(chunk) !== ext) return fail(415, sniffError);
      }
      if (received > max) fail(413, `The file is larger than ${maxLabel}`);
    });
    req.on("aborted", () => fail(400, "Upload was interrupted"));
    req.on("error", () => fail(400, "Upload failed"));
    out.on("error", () => fail(500, "Could not save the file"));
    out.on("finish", resolve);
    req.pipe(out);
  });

  if (failure) {
    await rm(target, { force: true });
    throw failure;
  }
  return name;
};

router.put("/:id/audio", requireUser, async (req, res) => {
  const row = await findOwned(req, req.pid);
  const name = await receiveFile(req, {
    types: AUDIO_TYPES,
    max: MAX_AUDIO,
    maxLabel: "60 MB",
    sniff: sniffAudio,
    prefix: req.pid,
    typeError: "Please upload an MP3, WAV or M4A file",
    sniffError: "The file content does not look like audio",
  });
  await prisma.podcast.update({ where: { id: req.pid }, data: { audioFile: name } });
  if (row.audioFile) await rm(path.join(UPLOAD_DIR, row.audioFile), { force: true });
  res.json(await respond(req, req.pid));
});

// ---------- обложка ----------

const COVER_TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

router.get("/:id/cover", async (req, res) => {
  const row = await findVisible(req, req.pid);
  if (!row.coverFile) throw new HttpError(404, "Cover not found");
  // Имя файла меняется при каждой загрузке (оно в ?v=), поэтому кэшировать можно надолго
  res.type(COVER_TYPES[row.coverFile.split(".").pop()] ?? "application/octet-stream");
  res.sendFile(path.join(UPLOAD_DIR, row.coverFile), {
    headers: { "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
});

router.put("/:id/cover", requireUser, async (req, res) => {
  const row = await findOwned(req, req.pid);
  const name = await receiveFile(req, {
    types: IMAGE_TYPES,
    max: MAX_COVER,
    maxLabel: "5 MB",
    sniff: sniffImage,
    prefix: `${req.pid}-cover`,
    typeError: "Please upload a JPG, PNG or WebP image",
    sniffError: "The file content does not look like an image",
  });
  await prisma.podcast.update({ where: { id: req.pid }, data: { coverFile: name } });
  if (row.coverFile) await rm(path.join(UPLOAD_DIR, row.coverFile), { force: true });
  res.json(await respond(req, req.pid));
});

router.delete("/:id/cover", requireUser, async (req, res) => {
  const row = await findOwned(req, req.pid);
  await prisma.podcast.update({ where: { id: req.pid }, data: { coverFile: null } });
  if (row.coverFile) await rm(path.join(UPLOAD_DIR, row.coverFile), { force: true });
  res.json(await respond(req, req.pid));
});

router.patch("/:id", requireUser, async (req, res) => {
  const row = await findOwned(req, req.pid);
  const meta = parseMeta(req.body, true);
  // Тексты меняем, только если они пришли; длина берётся новая, если её прислали вместе с новым аудио
  const content = req.body?.transcript !== undefined ? buildContent(req.body, meta.seconds ?? row.seconds) : null;
  if (req.body?.publish === true && !row.audioFile) throw new HttpError(400, "Upload an audio file first");
  const publishing = req.body?.publish === true && row.status === "draft";

  await prisma.$transaction(async (tx) => {
    await tx.podcast.update({
      where: { id: req.pid },
      data: {
        ...meta,
        // Имя и вуз автора могли измениться в профиле
        author: req.user.name,
        university: req.user.university || row.university,
        ...(publishing ? { status: AUTO_PUBLISH ? "published" : "pending", publishedAt: new Date() } : {}),
      },
    });
    if (content) await saveContent(tx, req.pid, content);
  });
  res.json(await respond(req, req.pid));
});

router.delete("/:id", requireUser, async (req, res) => {
  const row = await findOwned(req, req.pid);
  await prisma.podcast.delete({ where: { id: req.pid } });
  if (row.audioFile) await rm(path.join(UPLOAD_DIR, row.audioFile), { force: true });
  if (row.coverFile) await rm(path.join(UPLOAD_DIR, row.coverFile), { force: true });
  res.json({ ok: true });
});

export default router;

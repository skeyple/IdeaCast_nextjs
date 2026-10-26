// Разовый перенос данных из старой SQLite-базы в MySQL (id сохраняются).
// Запуск: npm run db:import-sqlite [путь к ideacast.db]  (по умолчанию server/data/ideacast.db)
// Таблицы в MySQL должны быть созданы (npm run db:deploy) и пусты. Сессии не переносятся: все войдут заново.
import { DatabaseSync } from "node:sqlite";
import { PrismaClient } from "@prisma/client";

const file = process.argv[2] ?? "server/data/ideacast.db";
const sqlite = new DatabaseSync(file, { readOnly: true });
const prisma = new PrismaClient();

const all = (sql) => sqlite.prepare(sql).all();
// SQLite хранит «YYYY-MM-DD HH:MM:SS» в UTC
const date = (s) => (s ? new Date(s.includes("T") ? s : `${s.replace(" ", "T")}Z`) : null);
const bool = (v) => !!v;

if ((await prisma.user.count()) || (await prisma.podcast.count())) {
  console.error("В MySQL уже есть данные — импорт остановлен, чтобы ничего не перезаписать.");
  process.exit(1);
}

const users = all("SELECT * FROM users");
await prisma.user.createMany({
  data: users.map((u) => ({
    id: u.id,
    name: u.name,
    university: u.university,
    email: u.email.toLowerCase(),
    passwordHash: u.password_hash,
    yandexId: u.yandex_id ?? null,
    bio: u.bio ?? "",
    wallPublic: bool(u.wall_public ?? 1),
    showEpisodes: bool(u.show_episodes ?? 1),
    showSaved: bool(u.show_saved),
    showLiked: bool(u.show_liked),
    showWords: bool(u.show_words),
    createdAt: date(u.created_at),
  })),
});

const podcasts = all("SELECT * FROM podcasts");
await prisma.podcast.createMany({
  data: podcasts.map((p) => ({
    id: p.id,
    userId: p.user_id,
    title: p.title,
    description: p.description ?? "",
    author: p.author,
    university: p.university,
    level: p.level,
    topic: p.topic,
    tone: p.tone,
    seconds: p.seconds,
    plays: p.plays,
    status: p.status,
    audioFile: p.audio_file,
    coverFile: p.cover_file ?? null,
    publishedAt: date(p.published_at),
    createdAt: date(p.created_at),
  })),
});

await prisma.like.createMany({ data: all("SELECT * FROM likes").map((r) => ({ userId: r.user_id, podcastId: r.podcast_id })) });
await prisma.saved.createMany({ data: all("SELECT * FROM saved").map((r) => ({ userId: r.user_id, podcastId: r.podcast_id })) });

await prisma.vocab.createMany({ data: all("SELECT * FROM vocab"), skipDuplicates: true });
await prisma.podcastVocab.createMany({
  data: all("SELECT * FROM podcast_vocab").map((r) => ({ podcastId: r.podcast_id, word: r.word, ipa: r.ipa, definition: r.definition, ru: r.ru })),
  skipDuplicates: true,
});
await prisma.userWord.createMany({
  data: all("SELECT * FROM user_words").map((r) => ({ userId: r.user_id, word: r.word, createdAt: date(r.created_at) })),
  skipDuplicates: true,
});

const lines = all("SELECT * FROM transcript_lines");
for (let i = 0; i < lines.length; i += 1000) {
  await prisma.transcriptLine.createMany({
    data: lines.slice(i, i + 1000).map((l) => ({ podcastId: l.podcast_id, idx: l.idx, t: l.t, endT: l.end_t ?? null, text: l.text, ru: l.ru ?? "" })),
  });
}

// Следующие id продолжат нумерацию сами: MySQL берёт максимум из таблицы
console.log(`Перенесено: пользователей ${users.length}, выпусков ${podcasts.length}, строк транскрипта ${lines.length}`);
await prisma.$disconnect();

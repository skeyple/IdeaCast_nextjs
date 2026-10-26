import { prisma } from "./db.js";

// Слова из личного словаря пользователя и выпуски, где они встречаются.
// Чужие черновики и выпуски на модерации в источниках не показываем: viewerId видит только свои.
export const userWords = async (userId, viewerId) => {
  const mine = await prisma.userWord.findMany({
    where: { userId },
    include: { vocab: true },
    orderBy: { createdAt: "desc" },
  });
  const sources = await prisma.podcastVocab.findMany({
    where: {
      word: { in: mine.map((w) => w.word) },
      podcast: { OR: [{ status: "published" }, ...(viewerId ? [{ userId: viewerId }] : [])] },
    },
    select: { word: true, podcast: { select: { id: true, title: true } } },
    orderBy: { podcastId: "asc" },
  });
  return mine.map(({ vocab: v }) => ({
    word: v.word,
    ipa: v.ipa,
    definition: v.definition,
    ru: v.ru,
    podcasts: sources.filter((s) => s.word.toLowerCase() === v.word.toLowerCase()).map((s) => s.podcast),
  }));
};

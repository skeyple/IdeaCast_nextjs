// Общие типы, константы и форматтеры. Сами данные приходят с сервера (/api).

export type Level = "A2" | "B1" | "B2" | "C1";
export type Topic = "Study" | "Career" | "Life" | "Tech" | "Creative";
export type Tone = "tomato" | "mint" | "lilac" | "sun" | "pink" | "coral" | "wine" | "ink";

export const LEVELS: Level[] = ["A2", "B1", "B2", "C1"];
export const TOPICS: Topic[] = ["Study", "Career", "Life", "Tech", "Creative"];

export interface Podcast {
  id: number;
  title: string;
  description: string;
  author: string;
  authorId: number | null;
  university: string;
  level: Level;
  topic: Topic;
  tone: Tone;
  seconds: number;
  likes: number;
  plays: number;
  date: string;
  hasAudio: boolean;
  // Адрес своей обложки или null — тогда рисуется цветная
  cover: string | null;
  status: "draft" | "pending" | "published";
  liked: boolean;
  saved: boolean;
  mine: boolean;
}

export interface VocabEntry {
  word: string;
  ipa: string;
  definition: string;
  ru: string;
  // Выпуски, где встречается слово (приходит только из /me/words)
  podcasts?: { id: number; title: string }[];
}

export interface TranscriptLine {
  t: number;
  end?: number | null;
  text: string;
  ru: string;
}

export interface User {
  id: number;
  name: string;
  university: string;
  email: string;
}

export const formatTime = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
};

export const formatMinutes = (s: number) => `${Math.max(1, Math.round(s / 60))} min`;

// Публичная страница пользователя (стена)
export interface WallSection {
  key: "episodes" | "saved" | "liked" | "words";
  // true — раздел видят все; для владельца false означает «видите только вы»
  visible: boolean;
  items: Podcast[] | VocabEntry[];
}

export interface PublicProfile {
  user: { id: number; name: string; university: string; bio: string; joined: string };
  own: boolean;
  wallEnabled: boolean;
  sections: WallSection[];
}

// Общее для входа через внешние сервисы (Яндекс ID, VK ID)
import { isDuplicate, prisma } from "./db.js";
import { createSession } from "./auth.js";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isProd = process.env.NODE_ENV === "production";

export const publicUrl = () => (process.env.PUBLIC_URL ?? "http://localhost:3000").replace(/\/$/, "");

export const safeNext = (next) => (typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/podcasts");

// Временная cookie со state (и PKCE-верификатором): живёт 10 минут, пока человек на сайте сервиса
export const setStateCookie = (res, name, payload) =>
  res.append(
    "Set-Cookie",
    `${name}=${Buffer.from(JSON.stringify(payload)).toString("base64url")}; HttpOnly; SameSite=Lax; Path=/; Max-Age=600${isProd ? "; Secure" : ""}`,
  );

export const clearStateCookie = (res, name) => res.append("Set-Cookie", `${name}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);

export const parseStateCookie = (raw) => {
  try {
    return JSON.parse(Buffer.from(raw ?? "", "base64url").toString());
  } catch {
    return null;
  }
};

// Ошибки возвращаем на страницу входа, а не JSON: пользователь пришёл сюда редиректом из браузера
export const oauthFail = (res, cookie, code) => {
  clearStateCookie(res, cookie);
  res.redirect(`${publicUrl()}/login?error=${code}`);
};

// Имя: первое подходящее значение из профиля, иначе часть почты до @
export const pickName = (candidates, email) =>
  (candidates.filter((v) => typeof v === "string").map((v) => v.trim()).find((v) => v.length >= 2) ?? email.split("@")[0]).slice(0, 80);

// Находит пользователя по id во внешнем сервисе или создаёт нового. field — поле в базе (yandexId, vkId).
// null — почта уже занята другим аккаунтом: автоматически не склеиваем, чтобы нельзя было захватить чужой аккаунт
export const signInWith = async (res, field, id, { email, name }) => {
  const select = { id: true, university: true };
  let user = await prisma.user.findUnique({ where: { [field]: id }, select });
  if (!user) {
    if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) return null;
    // Вуз сервис не знает: оставляем пустым, его спросят на странице /welcome.
    // passwordHash "!" не подходит ни под один пароль — входить можно только через сервис
    try {
      user = await prisma.user.create({ data: { name, university: "", email, passwordHash: "!", [field]: id }, select });
    } catch (e) {
      if (isDuplicate(e)) return null;
      throw e;
    }
  }
  await createSession(res, user.id);
  return user;
};

// Без вуза профиль неполный: сначала спрашиваем его
export const landingUrl = (user, next) =>
  `${publicUrl()}${user.university ? next : `/welcome?next=${encodeURIComponent(next)}`}`;

import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { prisma } from "./db.js";

const scryptAsync = promisify(scrypt);

export const COOKIE = "ic_session";
const SESSION_DAYS = 30;
const isProd = process.env.NODE_ENV === "production";

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// ---------- пароли ----------

export const hashPassword = async (password) => {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
};

export const verifyPassword = async (password, stored) => {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt") return false;
  const expected = Buffer.from(hash, "base64");
  const actual = await scryptAsync(password, Buffer.from(salt, "base64"), expected.length);
  return timingSafeEqual(actual, expected);
};

// ---------- сессии ----------
// В базе хранится только хеш токена: утечка БД не даёт войти в чужой аккаунт.

const sha256 = (s) => createHash("sha256").update(s).digest("hex");

export const createSession = async (res, userId) => {
  const token = randomBytes(32).toString("base64url");
  const maxAge = SESSION_DAYS * 24 * 3600;
  await prisma.session.create({ data: { tokenHash: sha256(token), userId, expiresAt: new Date(Date.now() + maxAge * 1000) } });
  res.append("Set-Cookie", `${COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${isProd ? "; Secure" : ""}`);
};

export const destroySession = async (req, res) => {
  const token = readCookie(req, COOKIE);
  if (token) await prisma.session.deleteMany({ where: { tokenHash: sha256(token) } });
  res.append("Set-Cookie", `${COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
};

export const readCookie = (req, name) => {
  for (const part of (req.headers.cookie ?? "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return null;
};

export const publicUser = (u) => ({ id: u.id, name: u.name, university: u.university, email: u.email });

// Кладёт пользователя в req.user, если сессия действительна
export const attachUser = async (req, _res, next) => {
  req.user = null;
  const token = readCookie(req, COOKIE);
  if (token) {
    const session = await prisma.session.findUnique({
      where: { tokenHash: sha256(token) },
      select: { expiresAt: true, user: { select: { id: true, name: true, university: true, email: true } } },
    });
    if (session && session.expiresAt > new Date()) req.user = session.user;
    else if (session) await prisma.session.deleteMany({ where: { tokenHash: sha256(token) } });
  }
  next();
};

// Просроченные сессии, которые никто не открывал, иначе копились бы в базе
export const purgeSessions = () => prisma.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });

export const requireUser = (req, _res, next) => {
  if (!req.user) throw new HttpError(401, "Please log in first");
  next();
};

// ---------- защита ----------

// CSRF: изменяющие запросы должны нести заголовок, который не отправить с чужой формы
export const requireXhr = (req, _res, next) => {
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.get("x-requested-with") !== "fetch") {
    throw new HttpError(403, "Missing X-Requested-With header");
  }
  next();
};

// Простой лимит попыток в памяти: не больше `max` за `windowMs` на ключ
export const rateLimit = (max, windowMs) => {
  const hits = new Map();
  return (key) => {
    const now = Date.now();
    const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (list.length >= max) throw new HttpError(429, "Too many attempts. Please try again later.");
    list.push(now);
    hits.set(key, list);
    if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  };
};

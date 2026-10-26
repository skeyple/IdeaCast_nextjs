import { Router } from "express";
import { isDuplicate, prisma } from "../db.js";
import { UNIVERSITIES, isUniversity } from "../universities.js";
import { HttpError, requireUser, createSession, destroySession, hashPassword, publicUser, rateLimit, verifyPassword } from "../auth.js";

const router = Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const limitLogin = rateLimit(10, 15 * 60 * 1000);
const limitRegister = rateLimit(5, 60 * 60 * 1000);

const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Список вузов для форм регистрации и профиля
router.get("/universities", (_req, res) => res.json(UNIVERSITIES));

// Дозаполнение профиля (например, после входа через Яндекс, где вуз неизвестен)
router.patch("/profile", requireUser, async (req, res) => {
  const university = str(req.body?.university, 40);
  const name = str(req.body?.name, 80);
  const bio = req.body?.bio === undefined ? undefined : str(req.body.bio, 300);
  const fields = {};
  if (!isUniversity(university)) fields.university = "Choose your university";
  if (name && name.length < 2) fields.name = "Enter your name";
  if (Object.keys(fields).length) return res.status(400).json({ error: "Please check the form", fields });
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { university, ...(name ? { name } : {}), ...(bio !== undefined ? { bio } : {}) },
  });
  res.json({ user: publicUser(user) });
});

router.get("/me", (req, res) => res.json({ user: req.user ? publicUser(req.user) : null }));

router.post("/register", async (req, res) => {
  limitRegister(req.ip);
  const name = str(req.body?.name, 80);
  const university = str(req.body?.university, 40);
  const email = str(req.body?.email, 200).toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  const fields = {};
  if (name.length < 2) fields.name = "Enter your name";
  if (!isUniversity(university)) fields.university = "Choose your university";
  if (!EMAIL_RE.test(email)) fields.email = "Enter a valid email address";
  if (password.length < 8 || password.length > 200) fields.password = "Use at least 8 characters";
  if (Object.keys(fields).length) return res.status(400).json({ error: "Please check the form", fields });

  const taken = () => res.status(409).json({ error: "An account with this email already exists", fields: { email: "This email is already registered" } });
  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) return taken();

  let user;
  try {
    user = await prisma.user.create({ data: { name, university, email, passwordHash: await hashPassword(password) } });
  } catch (e) {
    // Две одновременные регистрации с одной почтой: вторую остановит уникальный индекс
    if (isDuplicate(e)) return taken();
    throw e;
  }
  await createSession(res, user.id);
  res.status(201).json({ user: publicUser(user) });
});

router.post("/login", async (req, res) => {
  const email = str(req.body?.email, 200).toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  limitLogin(`${req.ip}:${email}`);

  const user = await prisma.user.findUnique({ where: { email } });
  // Одинаковый ответ для неверной почты и пароля — не раскрываем, какие адреса зарегистрированы
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new HttpError(401, "Wrong email or password");
  }
  await createSession(res, user.id);
  res.json({ user: publicUser(user) });
});

router.post("/logout", async (req, res) => {
  await destroySession(req, res);
  res.json({ ok: true });
});

export default router;

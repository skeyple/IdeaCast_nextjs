// Вход через VK ID: OAuth 2.1 с PKCE (https://id.vk.com/about/business/go/docs)
import { Router } from "express";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { readCookie } from "../auth.js";
import { EMAIL_RE, landingUrl, oauthFail, parseStateCookie, pickName, publicUrl, safeNext, setStateCookie, signInWith, clearStateCookie } from "../oauth.js";

const router = Router();
const STATE_COOKIE = "ic_oauth_vk";

// Базовый адрес можно подменить (VK_ID_URL), например на заглушку при тестах
const vkUrl = () => (process.env.VK_ID_URL ?? "https://id.vk.ru").replace(/\/$/, "");
const redirectUri = () => `${publicUrl()}/api/auth/vk/callback`;
const fail = (res, code) => oauthFail(res, STATE_COOKIE, code);

const sha256url = (s) => createHash("sha256").update(s).digest("base64url");

router.get("/", (req, res) => {
  if (!process.env.VK_CLIENT_ID) return fail(res, "vk_off");
  // state защищает от подделки callback, code_verifier — PKCE: код без него обменять нельзя.
  // Оба лежат в httpOnly-cookie и в браузере не читаются
  const state = randomBytes(24).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  setStateCookie(res, STATE_COOKIE, { state, verifier, next: safeNext(req.query.next) });
  const url = new URL(`${vkUrl()}/authorize`);
  url.search = new URLSearchParams({
    response_type: "code",
    client_id: process.env.VK_CLIENT_ID,
    redirect_uri: redirectUri(),
    state,
    code_challenge: sha256url(verifier),
    code_challenge_method: "S256",
    scope: "vkid.personal_info email",
  }).toString();
  res.redirect(url.toString());
});

router.get("/callback", async (req, res) => {
  const saved = parseStateCookie(readCookie(req, STATE_COOKIE));
  const got = Buffer.from(String(req.query.state ?? ""));
  const want = Buffer.from(String(saved?.state ?? ""));
  if (!want.length || got.length !== want.length || !timingSafeEqual(got, want) || typeof saved.verifier !== "string") {
    return fail(res, "vk_state");
  }
  if (req.query.error || typeof req.query.code !== "string") return fail(res, "vk_denied");
  // device_id приходит вместе с кодом и обязателен при обмене
  const deviceId = typeof req.query.device_id === "string" ? req.query.device_id.slice(0, 200) : "";
  if (!deviceId) return fail(res, "vk_failed");

  let info;
  let grantedScope = "";
  try {
    const form = {
      grant_type: "authorization_code",
      code: req.query.code,
      code_verifier: saved.verifier,
      redirect_uri: redirectUri(),
      client_id: process.env.VK_CLIENT_ID,
      device_id: deviceId,
      state: saved.state,
    };
    // Сервисный ключ нужен только конфиденциальному приложению
    if (process.env.VK_CLIENT_SECRET) form.client_secret = process.env.VK_CLIENT_SECRET;
    const tokenRes = await fetch(`${vkUrl()}/oauth2/auth`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(form),
    });
    const token = await tokenRes.json();
    if (!tokenRes.ok || token.error || typeof token.access_token !== "string") throw new Error(token.error_description ?? token.error ?? "token");
    grantedScope = typeof token.scope === "string" ? token.scope : "";

    const infoRes = await fetch(`${vkUrl()}/oauth2/user_info`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: process.env.VK_CLIENT_ID, access_token: token.access_token }),
    });
    if (!infoRes.ok) throw new Error("user_info");
    info = await infoRes.json();
  } catch (e) {
    console.error("VK ID OAuth:", e.message);
    return fail(res, "vk_failed");
  }

  // Ответ — { user: {...} }; на случай плоского ответа берём и его. Формату не доверяем: всё проверяем
  const u = info?.user && typeof info.user === "object" ? info.user : info;
  const vkId = typeof u?.user_id === "string" || typeof u?.user_id === "number" ? String(u.user_id).trim() : "";
  if (!/^\d{1,32}$/.test(vkId)) {
    console.error("VK ID OAuth: unexpected user_id, keys =", Object.keys(u ?? {}).join(","));
    return fail(res, "vk_failed");
  }
  const email = typeof u.email === "string" ? u.email.trim().toLowerCase() : "";
  if (!email) {
    // email приходит только при выданном праве email и если он есть у аккаунта
    console.error("VK ID OAuth: no email, granted scope =", JSON.stringify(grantedScope), "keys =", Object.keys(u).join(","));
    return fail(res, "vk_no_email");
  }
  if (email.length > 200 || !EMAIL_RE.test(email)) {
    console.error("VK ID OAuth: invalid email");
    return fail(res, "vk_failed");
  }
  const name = pickName([[u.first_name, u.last_name].filter((v) => typeof v === "string" && v.trim()).join(" ")], email);

  const user = await signInWith(res, "vkId", vkId, { email, name });
  if (!user) return fail(res, "vk_email_taken");
  clearStateCookie(res, STATE_COOKIE);
  res.redirect(landingUrl(user, safeNext(saved.next)));
});

export default router;

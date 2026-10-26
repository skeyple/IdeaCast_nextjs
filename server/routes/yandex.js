import { Router } from "express";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { readCookie } from "../auth.js";
import { EMAIL_RE, clearStateCookie, landingUrl, oauthFail, parseStateCookie, pickName, publicUrl, safeNext, setStateCookie, signInWith } from "../oauth.js";

const router = Router();
const STATE_COOKIE = "ic_oauth";

const redirectUri = () => `${publicUrl()}/api/auth/yandex/callback`;
const fail = (res, code) => oauthFail(res, STATE_COOKIE, code);

router.get("/", (req, res) => {
  if (!process.env.YANDEX_CLIENT_ID || !process.env.YANDEX_CLIENT_SECRET) return fail(res, "yandex_off");
  // state защищает от подделки callback: вернуться он должен с тем же значением, что лежит в cookie
  const state = randomBytes(24).toString("base64url");
  setStateCookie(res, STATE_COOKIE, { state, next: safeNext(req.query.next) });
  const url = new URL("https://oauth.yandex.ru/authorize");
  url.search = new URLSearchParams({
    response_type: "code",
    client_id: process.env.YANDEX_CLIENT_ID,
    redirect_uri: redirectUri(),
    state,
  }).toString();
  res.redirect(url.toString());
});

router.get("/callback", async (req, res) => {
  const saved = parseStateCookie(readCookie(req, STATE_COOKIE));
  const got = Buffer.from(String(req.query.state ?? ""));
  const want = Buffer.from(String(saved?.state ?? ""));
  if (!want.length || got.length !== want.length || !timingSafeEqual(got, want)) return fail(res, "yandex_state");
  if (req.query.error || typeof req.query.code !== "string") return fail(res, "yandex_denied");

  let info;
  try {
    const tokenRes = await fetch("https://oauth.yandex.ru/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code: req.query.code,
        client_id: process.env.YANDEX_CLIENT_ID,
        client_secret: process.env.YANDEX_CLIENT_SECRET,
      }),
    });
    const token = await tokenRes.json();
    if (!tokenRes.ok || !token.access_token) throw new Error(token.error_description ?? "token");
    const infoRes = await fetch("https://login.yandex.ru/info?format=json", { headers: { Authorization: `OAuth ${token.access_token}` } });
    if (!infoRes.ok) throw new Error("info");
    info = await infoRes.json();
  } catch (e) {
    console.error("Yandex OAuth:", e.message);
    return fail(res, "yandex_failed");
  }

  // Проверяем, что Яндекс вернул то, что нам нужно, и не доверяем формату ответа
  const yandexId = typeof info?.id === "string" || typeof info?.id === "number" ? String(info.id).trim() : "";
  const email = typeof info?.default_email === "string" ? info.default_email.trim().toLowerCase() : "";
  if (!/^\d{1,32}$/.test(yandexId)) {
    console.error("Yandex OAuth: unexpected id, keys =", Object.keys(info ?? {}).join(","));
    return fail(res, "yandex_failed");
  }
  if (!email) {
    // default_email приходит только при выданном праве login:email
    console.error("Yandex OAuth: no email, keys =", Object.keys(info).join(","));
    return fail(res, "yandex_no_email");
  }
  if (email.length > 200 || !EMAIL_RE.test(email)) {
    console.error("Yandex OAuth: invalid email");
    return fail(res, "yandex_failed");
  }
  const fullName = [info.first_name, info.last_name].filter((v) => typeof v === "string" && v.trim()).join(" ");
  const name = pickName([info.real_name, fullName, info.display_name, info.login], email);

  const user = await signInWith(res, "yandexId", yandexId, { email, name });
  if (!user) return fail(res, "yandex_email_taken");
  clearStateCookie(res, STATE_COOKIE);
  res.redirect(landingUrl(user, safeNext(saved.next)));
});

export default router;

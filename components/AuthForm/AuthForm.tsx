"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import cn from "clsx";
import Logo from "@/components/Logo/Logo";
import Button from "@/components/Button/Button";
import Cover from "@/components/Cover/Cover";
import Select from "@/components/Select/Select";
import { useAuth } from "@/components/AuthProvider/AuthProvider";
import { useUniversities } from "@/hooks/useUniversities";
import { api, ApiError } from "@/lib/api";
import type { Tone, User } from "@/lib/data";
import s from "./AuthForm.module.scss";

// Примеры карточек на правой панели (чисто декоративные)
const SAMPLES: { tone: Tone; level: string; title: string; author: string; university: string }[] = [
  { tone: "mint", level: "B1", title: "My first internship: scary and awesome", author: "Dmitry Orlov", university: "ITMO" },
  { tone: "mint", level: "B2", title: "Your first hackathon: what to pack", author: "Roman Lebedev", university: "MIPT" },
];

const OAUTH_ERRORS: Record<string, string> = {
  yandex_denied: "Yandex sign-in was cancelled.",
  yandex_state: "The Yandex sign-in expired. Please try again.",
  yandex_failed: "Yandex sign-in failed. Please try again.",
  yandex_no_email: "Yandex did not share your email. Allow access to your email and try again.",
  yandex_off: "Yandex sign-in is not configured yet.",
  yandex_email_taken: "An account with this email already exists. Log in with your password.",
  vk_denied: "VK ID sign-in was cancelled.",
  vk_state: "The VK ID sign-in expired. Please try again.",
  vk_failed: "VK ID sign-in failed. Please try again.",
  vk_no_email: "VK ID did not share your email. Allow access to your email and try again.",
  vk_off: "VK ID sign-in is not configured yet.",
  vk_email_taken: "An account with this email already exists. Log in with your password.",
};

// Возвращаем туда, откуда пришли; внешние адреса не пускаем
const safeNext = (next: string | null) => (next && next.startsWith("/") && !next.startsWith("//") ? next : "/podcasts");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = Partial<Record<"name" | "university" | "email" | "password" | "agree", string>>;

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const isRegister = mode === "register";
  const [values, setValues] = useState({ name: "", university: "", email: "", password: "" });
  const [agree, setAgree] = useState(false);
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [oauthError] = useState(() =>
    typeof location === "undefined" ? "" : (OAUTH_ERRORS[new URLSearchParams(location.search).get("error") ?? ""] ?? ""),
  );
  const { setUser } = useAuth();
  const universities = useUniversities();

  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const validate = () => {
    const er: Errors = {};
    if (isRegister && values.name.trim().length < 2) er.name = "Enter your name";
    if (isRegister && !values.university) er.university = "Choose your university";
    if (!EMAIL_RE.test(values.email)) er.email = "Enter a valid email address";
    if (values.password.length < 8) er.password = "Use at least 8 characters";
    if (isRegister && !agree) er.agree = "Please accept the rules to continue";
    return er;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    setFormError("");
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const body = isRegister
        ? { name: values.name.trim(), university: values.university, email: values.email.trim(), password: values.password }
        : { email: values.email.trim(), password: values.password };
      const { user } = await api<{ user: User }>(isRegister ? "/auth/register" : "/auth/login", { method: "POST", body });
      setUser(user);
      router.push(safeNext(new URLSearchParams(location.search).get("next")));
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      setFormError(err instanceof ApiError ? err.message : "Something went wrong");
      setBusy(false);
    }
  };

  const nextPath = typeof location === "undefined" ? "/podcasts" : safeNext(new URLSearchParams(location.search).get("next"));
  const sample = SAMPLES[isRegister ? 1 : 0];

  return (
    <div className={s.page}>
      <section className={s.formSide}>
        <Logo />
        <div className={s.formWrap}>
          <h1 className={s.title}>{isRegister ? "Hello, newcomer!" : "Welcome back!"}</h1>
          <p className={s.sub}>
            {isRegister
              ? "Create an account to listen, like, save words and upload your own episodes."
              : "Log in to keep listening and manage your episodes."}
          </p>

          <form className={s.form} onSubmit={submit} noValidate>
            {isRegister && (
              <>
                <Field label="Your name" error={errors.name} id="name">
                  <input id="name" autoComplete="name" placeholder="First and last name" value={values.name} onChange={set("name")} aria-invalid={!!errors.name} />
                </Field>
                <Field label="University" error={errors.university} id="university">
                  <Select
                    id="university"
                    placeholder="Choose your university"
                    value={values.university}
                    onChange={(v) => {
                      setValues((vs) => ({ ...vs, university: v }));
                      setErrors((er) => ({ ...er, university: undefined }));
                    }}
                    options={universities}
                    aria-invalid={!!errors.university}
                  />
                </Field>
              </>
            )}
            <Field label={isRegister ? "Student email" : "Email"} error={errors.email} id="email">
              <input id="email" type="email" autoComplete="email" placeholder="you@university.edu" value={values.email} onChange={set("email")} aria-invalid={!!errors.email} />
            </Field>
            <Field label="Password" error={errors.password} id="password">
              <div className={s.pass}>
                <input
                  id="password"
                  type={show ? "text" : "password"}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  placeholder={isRegister ? "At least 8 characters" : "Your password"}
                  value={values.password}
                  onChange={set("password")}
                  aria-invalid={!!errors.password}
                />
                <button type="button" className={s.toggle} onClick={() => setShow((v) => !v)}>
                  {show ? "Hide" : "Show"}
                </button>
              </div>
            </Field>

            {isRegister ? (
              <div>
                <label className={s.check}>
                  <input type="checkbox" checked={agree} onChange={(e) => { setAgree(e.target.checked); setErrors((er) => ({ ...er, agree: undefined })); }} />
                  <span className={s.box} aria-hidden="true">✓</span>
                  I agree to the rules and the privacy policy
                </label>
                {errors.agree && <p className={s.error}>{errors.agree}</p>}
              </div>
            ) : (
              <div className={s.row}>
                <label className={s.check}>
                  <input type="checkbox" defaultChecked />
                  <span className={s.box} aria-hidden="true">✓</span>
                  Remember me
                </label>
                <Link href="/login" className={s.forgot}>
                  Forgot password?
                </Link>
              </div>
            )}

            {(formError || oauthError) && (
              <p className={s.formError} role="alert">
                {formError || oauthError}
              </p>
            )}
            <Button type="submit" full disabled={busy}>
              {busy ? "One moment…" : isRegister ? "Create account" : "Log in"}
            </Button>
          </form>

          <p className={s.or}>or</p>
          <div className={s.social}>
            <Button variant="paper" full href={`/api/auth/yandex?next=${encodeURIComponent(nextPath)}`}>
              Yandex ID
            </Button>
            <Button variant="paper" full href={`/api/auth/vk?next=${encodeURIComponent(nextPath)}`}>
              VK ID
            </Button>
          </div>

          <p className={s.switch}>
            {isRegister ? "Already have an account?" : "No account yet?"}{" "}
            <Link href={isRegister ? "/login" : "/register"}>{isRegister ? "Log in" : "Sign up"}</Link>
          </p>
        </div>
      </section>

      <aside className={cn(s.visual, isRegister ? s.mint : s.sun)} aria-hidden="true">
        <span className={s.hand}>{isRegister ? "better together ✎" : "we were waiting for you ✎"}</span>
        <h2 className={s.quote}>{isRegister ? "Join a team that sounds great" : "Real voices of real students"}</h2>
        <div className={s.sample}>
          <Cover tone={sample.tone} className={s.sampleCover}>
            <span className={s.sampleTag}>{sample.level}</span>
          </Cover>
          <p className={s.sampleTitle}>{sample.title}</p>
          <p className={s.sampleMeta}>
            {sample.author} · {sample.university}
          </p>
        </div>
        <div className={s.faces}>
          <span style={{ background: "#ff5a36" }} />
          <span style={{ background: "#ffb3c7" }} />
          <span style={{ background: "#b9a6ff" }} />
          <span style={{ background: "#ffc83d" }} />
          <b>120+ students already here</b>
        </div>
      </aside>
    </div>
  );
}

function Field({ label, error, id, children }: { label: string; error?: string; id: string; children: React.ReactNode }) {
  return (
    <div className={cn(s.field, error && s.invalid)}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <p className={s.error}>{error}</p>}
    </div>
  );
}

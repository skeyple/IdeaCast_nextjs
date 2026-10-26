"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Nav from "@/components/Nav/Nav";
import Footer from "@/components/Footer/Footer";
import Button from "@/components/Button/Button";
import Select from "@/components/Select/Select";
import { useAuth } from "@/components/AuthProvider/AuthProvider";
import { useUniversities } from "@/hooks/useUniversities";
import { api, ApiError, errorMessage } from "@/lib/api";
import type { User } from "@/lib/data";
import s from "./WelcomeView.module.scss";

// Куда вернуть после сохранения: только внутренние пути
const safeNext = (next: string | null) => (next && next.startsWith("/") && !next.startsWith("//") ? next : "/podcasts");

// Страница дозаполнения профиля: после входа через Яндекс вуз неизвестен
export default function WelcomeView() {
  const router = useRouter();
  const { user, setUser } = useAuth();
  const universities = useUniversities();
  const [name, setName] = useState<string | null>(null);
  const [university, setUniversity] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user === null) router.replace(`/login?next=${encodeURIComponent("/welcome")}`);
  }, [user, router]);

  if (!user) return (
    <>
      <Nav variant="app" />
      <main className={s.main} />
    </>
  );

  const nameValue = name ?? user.name;
  const universityValue = university ?? user.university;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (nameValue.trim().length < 2) er.name = "Enter your name";
    if (!universityValue) er.university = "Choose your university";
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const res = await api<{ user: User }>("/auth/profile", { method: "PATCH", body: { name: nameValue.trim(), university: universityValue } });
      setUser(res.user);
      router.push(safeNext(new URLSearchParams(location.search).get("next")));
    } catch (err) {
      setErrors(err instanceof ApiError && err.fields ? err.fields : { form: errorMessage(err) });
      setBusy(false);
    }
  };

  return (
    <>
      <Nav variant="app" />
      <main className={s.main}>
        <form className={s.card} onSubmit={submit} noValidate>
          <span className={s.hand}>almost there ✎</span>
          <h1 className={s.title}>Finish your profile</h1>
          <p className={s.sub}>We got your name and email from your account. Tell us where you study: it shows next to your episodes.</p>

          <div className={s.field}>
            <label htmlFor="w-name">Your name</label>
            <input id="w-name" value={nameValue} onChange={(e) => setName(e.target.value)} autoComplete="name" aria-invalid={!!errors.name} />
            {errors.name && <p className={s.error}>{errors.name}</p>}
          </div>

          <div className={s.field}>
            <label htmlFor="w-uni">University</label>
            <Select id="w-uni" placeholder="Choose your university" value={universityValue} onChange={setUniversity} options={universities} aria-invalid={!!errors.university} />
            {errors.university && <p className={s.error}>{errors.university}</p>}
          </div>

          <p className={s.email}>{user.email}</p>
          {errors.form && (
            <p className={s.formError} role="alert">
              {errors.form}
            </p>
          )}
          <Button type="submit" full disabled={busy}>
            {busy ? "Saving…" : "Continue"}
          </Button>
        </form>
      </main>
      <Footer />
    </>
  );
}

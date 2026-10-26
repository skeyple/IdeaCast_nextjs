"use client";

import { useEffect, useState } from "react";
import cn from "clsx";
import Nav from "@/components/Nav/Nav";
import Footer from "@/components/Footer/Footer";
import Button from "@/components/Button/Button";
import Select from "@/components/Select/Select";
import { useAuth } from "@/components/AuthProvider/AuthProvider";
import { useUniversities } from "@/hooks/useUniversities";
import { api, ApiError, errorMessage } from "@/lib/api";
import type { User } from "@/lib/data";
import s from "./SettingsView.module.scss";

interface Settings {
  name: string;
  university: string;
  bio: string;
  wallPublic: boolean;
  episodes: boolean;
  saved: boolean;
  liked: boolean;
  words: boolean;
}

type Flag = "wallPublic" | "episodes" | "saved" | "liked" | "words";

const SECTIONS: { key: Exclude<Flag, "wallPublic">; title: string; text: string }[] = [
  { key: "episodes", title: "My episodes", text: "Episodes you published." },
  { key: "saved", title: "Saved episodes", text: "Episodes you pressed Save on." },
  { key: "liked", title: "Liked episodes", text: "Episodes you liked." },
  { key: "words", title: "My words", text: "Words from your personal list." },
];

export default function SettingsView() {
  const { user, setUser } = useAuth();
  const universities = useUniversities();
  const [data, setData] = useState<Settings | null>(null);
  const [form, setForm] = useState({ name: "", university: "", bio: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [flagError, setFlagError] = useState("");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    api<Settings>("/me/settings")
      .then((d) => {
        if (cancelled) return;
        setData(d);
        setForm({ name: d.name, university: d.university, bio: d.bio });
      })
      .catch((e) => !cancelled && setFlagError(errorMessage(e)));
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (user === null) {
    return (
      <>
        <Nav variant="app" />
        <main className={s.main}>
          <div className={s.card}>
            <h1 className={s.h1}>Log in to open settings</h1>
            <Button href="/login?next=/settings">Log in</Button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (form.name.trim().length < 2) er.name = "Enter your name";
    if (!form.university) er.university = "Choose your university";
    setErrors(er);
    setSaved(false);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const res = await api<{ user: User }>("/auth/profile", { method: "PATCH", body: { ...form, name: form.name.trim() } });
      setUser(res.user);
      setSaved(true);
    } catch (err) {
      setErrors(err instanceof ApiError && err.fields ? err.fields : { form: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  // Переключатели сохраняются сразу; при ошибке возвращаем прежнее значение
  const toggle = async (key: Flag) => {
    if (!data) return;
    const next = !data[key];
    setData({ ...data, [key]: next });
    setFlagError("");
    try {
      await api("/me/settings", { method: "PATCH", body: { [key]: next } });
    } catch (e) {
      setData((d) => (d ? { ...d, [key]: !next } : d));
      setFlagError(errorMessage(e));
    }
  };

  return (
    <>
      <Nav variant="app" />
      <main className={s.main}>
        <div className={s.head}>
          <h1 className={s.h1}>Settings</h1>
          {user && (
            <Button href={`/u/${user.id}`} variant="paper" size="sm">
              View my public page
            </Button>
          )}
        </div>

        <form className={s.card} onSubmit={saveProfile} noValidate>
          <h2>Profile</h2>
          <div className={s.field}>
            <label htmlFor="s-name">Name</label>
            <input id="s-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={80} aria-invalid={!!errors.name} />
            {errors.name && <p className={s.error}>{errors.name}</p>}
          </div>
          <div className={s.field}>
            <label htmlFor="s-uni">University</label>
            <Select id="s-uni" placeholder="Choose your university" value={form.university} onChange={(v) => setForm({ ...form, university: v })} options={universities} aria-invalid={!!errors.university} />
            {errors.university && <p className={s.error}>{errors.university}</p>}
          </div>
          <div className={s.field}>
            <label htmlFor="s-bio">About you</label>
            <textarea id="s-bio" rows={3} maxLength={300} placeholder="A line or two about you: what you study, what you like to talk about" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
            <p className={s.hint}>{form.bio.length}/300</p>
          </div>
          {errors.form && (
            <p className={s.error} role="alert">
              {errors.form}
            </p>
          )}
          <div className={s.row}>
            <Button type="submit" disabled={busy || !data}>
              {busy ? "Saving…" : "Save profile"}
            </Button>
            {saved && <span className={s.ok}>Saved ✓</span>}
          </div>
          <p className={s.hint}>Your email ({user?.email}) is never shown on your page.</p>
        </form>

        <section className={s.card} aria-label="Wall">
          <h2>Wall</h2>
          <p className={s.sub}>Your wall is a public page anyone with the link can open. Choose what is on it.</p>
          {!data ? (
            <p className={s.hint}>Loading…</p>
          ) : (
            <>
              <Row title="Show my wall" text="Turn off to hide everything below. Only your name and university stay visible." on={data.wallPublic} onToggle={() => toggle("wallPublic")} strong />
              <div className={cn(s.sections, !data.wallPublic && s.off)}>
                {SECTIONS.map((sec) => (
                  <Row key={sec.key} title={sec.title} text={sec.text} on={data[sec.key]} onToggle={() => toggle(sec.key)} disabled={!data.wallPublic} />
                ))}
              </div>
            </>
          )}
          {flagError && (
            <p className={s.error} role="alert">
              {flagError}
            </p>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}

function Row({ title, text, on, onToggle, disabled, strong }: { title: string; text: string; on: boolean; onToggle: () => void; disabled?: boolean; strong?: boolean }) {
  return (
    <div className={cn(s.toggleRow, strong && s.strong)}>
      <div>
        <b>{title}</b>
        <p>{text}</p>
      </div>
      <button type="button" role="switch" aria-checked={on} aria-label={title} disabled={disabled} className={cn(s.switch, on && s.switchOn)} onClick={onToggle}>
        <i />
      </button>
    </div>
  );
}

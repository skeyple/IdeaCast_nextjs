"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import cn from "clsx";
import Nav from "@/components/Nav/Nav";
import Footer from "@/components/Footer/Footer";
import Button from "@/components/Button/Button";
import PodcastCard from "@/components/PodcastCard/PodcastCard";
import { useAuth } from "@/components/AuthProvider/AuthProvider";
import { api, errorMessage } from "@/lib/api";
import type { Podcast, VocabEntry } from "@/lib/data";
import s from "./LibraryView.module.scss";

type Tab = "saved" | "liked" | "mine" | "words";

const TABS: { id: Tab; label: string; empty: string }[] = [
  { id: "saved", label: "Saved", empty: "Press “Save” on an episode and it will show up here." },
  { id: "liked", label: "Liked", empty: "Episodes you like with ♥ will show up here." },
  { id: "mine", label: "My episodes", empty: "You haven’t uploaded anything yet." },
  { id: "words", label: "My words", empty: "Tap “+” next to a word in an episode to build your list." },
];

const STATUS: Record<string, string> = { draft: "Draft", pending: "On review", published: "Published" };

interface Data {
  saved: Podcast[];
  liked: Podcast[];
  mine: Podcast[];
  words: VocabEntry[];
}

export default function LibraryView() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>("saved");
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    Promise.all([
      api<Podcast[]>("/me/saved"),
      api<Podcast[]>("/me/liked"),
      api<Podcast[]>("/me/podcasts"),
      api<VocabEntry[]>("/me/words"),
    ])
      .then(([saved, liked, mine, words]) => !cancelled && setData({ saved, liked, mine, words }))
      .catch((e) => !cancelled && setError(errorMessage(e)));
    return () => {
      cancelled = true;
    };
  }, [user]);

  const removeWord = async (word: string) => {
    if (!data) return;
    const before = data;
    setData({ ...data, words: data.words.filter((w) => w.word !== word) });
    try {
      await api(`/me/words/${encodeURIComponent(word)}`, { method: "DELETE" });
    } catch {
      setData(before);
    }
  };

  const removeEpisode = async (id: number) => {
    if (!data || !confirm("Delete this episode for good?")) return;
    try {
      await api(`/podcasts/${id}`, { method: "DELETE" });
      setData({ ...data, mine: data.mine.filter((p) => p.id !== id) });
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  if (user === null) {
    return (
      <>
        <Nav variant="app" />
        <main className={s.main}>
          <div className={s.gate}>
            <span className={s.hand}>your own shelf ✎</span>
            <h1 className={s.h1}>Log in to see your library</h1>
            <p>Saved episodes, likes and the words you collect live here.</p>
            <div className={s.gateActions}>
              <Button href="/login?next=/library">Log in</Button>
              <Button variant="paper" href="/register">
                Sign up
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const current = TABS.find((t) => t.id === tab)!;
  const count = (id: Tab) => (data ? data[id].length : 0);

  return (
    <>
      <Nav variant="app" />
      <main className={s.main}>
        <div className={s.head}>
          <h1 className={s.h1}>My library</h1>
          <span className={s.hand}>everything you kept</span>
        </div>

        <div className={s.tabs} role="tablist" aria-label="Library sections">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={cn(s.tab, tab === t.id && s.on)} onClick={() => setTab(t.id)}>
              {t.label} <span className={s.count}>{count(t.id)}</span>
            </button>
          ))}
        </div>

        {error && (
          <p className={s.error} role="alert">
            {error}
          </p>
        )}

        {!data && !error ? (
          <p className={s.muted}>Loading…</p>
        ) : data && !data[tab].length ? (
          <div className={s.empty}>
            <p>{current.empty}</p>
            {tab === "mine" ? <Button href="/upload">Upload an episode</Button> : <Button href="/podcasts">Browse podcasts</Button>}
          </div>
        ) : data && tab === "words" ? (
          <ul className={s.words}>
            {data.words.map((w) => (
              <li key={w.word} className={s.word}>
                <div>
                  <b>{w.word}</b> <span className={s.ipa}>{w.ipa}</span>
                  <p className={s.ru}>{w.ru}</p>
                  {w.definition && <p className={s.def}>{w.definition}</p>}
                  {!!w.podcasts?.length && (
                    <p className={s.sources}>
                      From:{" "}
                      {w.podcasts.map((p, i) => (
                        <span key={p.id}>
                          {i > 0 && ", "}
                          <Link href={`/podcasts/${p.id}?word=${encodeURIComponent(w.word)}`}>{p.title}</Link>
                        </span>
                      ))}
                    </p>
                  )}
                </div>
                <button type="button" className={s.remove} onClick={() => removeWord(w.word)} aria-label={`Remove ${w.word}`}>
                  ✕
                </button>
              </li>
            ))}
          </ul>
        ) : data ? (
          <div className={s.grid}>
            {(data[tab] as Podcast[]).map((p) => (
              <div key={p.id} className={s.item}>
                <PodcastCard podcast={p} />
                {tab === "mine" && (
                  <div className={s.mineBar}>
                    <span className={cn(s.badge, s[p.status])}>{STATUS[p.status] ?? p.status}</span>
                    <span className={s.barActions}>
                      <Link href={`/podcasts/${p.id}/edit`} className={s.edit}>
                        Edit
                      </Link>
                      <button type="button" className={s.delete} onClick={() => removeEpisode(p.id)}>
                        Delete
                      </button>
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : null}
      </main>
      <Footer />
    </>
  );
}

"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import cn from "clsx";
import Nav from "@/components/Nav/Nav";
import Footer from "@/components/Footer/Footer";
import Cover from "@/components/Cover/Cover";
import PodcastCard from "@/components/PodcastCard/PodcastCard";
import { useAuth } from "@/components/AuthProvider/AuthProvider";
import { usePlayback } from "@/hooks/usePlayback";
import { api, ApiError } from "@/lib/api";
import { formatMinutes, formatTime, type Podcast, type TranscriptLine, type VocabEntry } from "@/lib/data";
import s from "./EpisodeView.module.scss";

// Браузер перематывает mp3 с погрешностью и может встать чуть раньше метки: без запаса подсветится предыдущая фраза
const SEEK_SLACK = 0.5;
// Сколько ждать после ручной прокрутки, прежде чем снова следовать за звуком
const RESUME_MS = 3000;
const SPEEDS = [0.75, 1, 1.25, 1.5];
const BARS = Array.from({ length: 44 }, (_, i) => 14 + Math.round(Math.abs(Math.sin(i * 1.7) * 26 + Math.cos(i * 0.6) * 12)));
const escapeRe = (w: string) => w.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&");

interface Props {
  podcast: Podcast;
  transcript: TranscriptLine[];
  vocab: VocabEntry[];
  others: Podcast[];
}

export default function EpisodeView({ podcast: initial, transcript: TRANSCRIPT, vocab: VOCAB, others }: Props) {
  const router = useRouter();
  const { user } = useAuth();
  const [p, setP] = useState(initial);
  const { playing, time, speed, toggle, seek, setSpeed, element } = usePlayback(p);
  const [lang, setLang] = useState<"en" | "ru">("en");
  const [words, setWords] = useState<string[]>([]);
  // ?word=… приходит из «My words»: сразу открываем карточку этого слова
  const wordParam = useSearchParams().get("word")?.toLowerCase() ?? null;
  const [selected, setSelected] = useState<string | null>(wordParam && VOCAB.some((v) => v.word === wordParam) ? wordParam : null);
  const [notice, setNotice] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  const vocabRe = useMemo(
    () => (VOCAB.length ? new RegExp(`(${VOCAB.map((v) => escapeRe(v.word)).join("|")})`, "gi") : null),
    [VOCAB],
  );

  // Личные данные (лайк, закладка, слова) приходят отдельно: страница рендерится на сервере без кэша пользователя
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    api<Podcast>(`/podcasts/${initial.id}`).then((fresh) => !cancelled && setP(fresh)).catch(() => {});
    api<VocabEntry[]>("/me/words")
      .then((list) => !cancelled && setWords(list.map((w) => w.word)))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user, initial.id]);

  // Текущая фраза: последняя начавшаяся; если у неё задан конец и он прошёл — подсветки нет (пауза между фразами)
  const active = useMemo(() => {
    let idx = -1;
    TRANSCRIPT.forEach((l, i) => {
      if (time + SEEK_SLACK >= l.t) idx = i;
    });
    const line = TRANSCRIPT[idx];
    return line && line.end != null && time >= line.end ? -1 : idx;
  }, [time, TRANSCRIPT]);

  // Текст подкручиваем сам, только пока играет звук, и не раньше чем через 3 секунды после того, как
  // человек сам его пролистал. Клик по метке список не двигает.
  const touchedAt = useRef(0);
  const resumeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [resumeTick, setResumeTick] = useState(0);
  const markTouched = () => {
    touchedAt.current = Date.now();
    clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setResumeTick((t) => t + 1), RESUME_MS + 100);
  };
  useEffect(() => () => clearTimeout(resumeTimer.current), []);

  useEffect(() => {
    if (!playing || active < 0 || Date.now() - touchedAt.current < RESUME_MS) return;
    const el = listRef.current?.querySelector<HTMLElement>(`[data-line="${active}"]`);
    const box = listRef.current;
    if (!el || !box) return;
    // Считаем по реальным координатам: offsetTop зависит от того, какой предок позиционирован
    const shift = el.getBoundingClientRect().top - box.getBoundingClientRect().top;
    // Фраза уже на экране — ничего не двигаем
    if (shift >= 0 && shift + el.offsetHeight <= box.clientHeight) return;
    box.scrollTo({ top: box.scrollTop + shift - 12, behavior: "smooth" });
  }, [active, playing, resumeTick]);

  // Действия для залогиненных: без входа отправляем на /login и возвращаем обратно
  const needLogin = () => {
    router.push(`/login?next=${encodeURIComponent(`/podcasts/${p.id}`)}`);
  };

  const toggleFlag = async (kind: "like" | "save") => {
    if (!user) return needLogin();
    const on = kind === "like" ? p.liked : p.saved;
    // Оптимистично меняем сразу, при ошибке откатываем
    const before = p;
    setP({
      ...p,
      ...(kind === "like" ? { liked: !on, likes: p.likes + (on ? -1 : 1) } : { saved: !on }),
    });
    try {
      await api(`/podcasts/${p.id}/${kind}`, { method: on ? "DELETE" : "PUT" });
      setNotice("");
    } catch (e) {
      setP(before);
      if (e instanceof ApiError && e.status === 401) return needLogin();
      setNotice("Couldn't save that. Please try again.");
    }
  };

  const toggleWord = async (w: string) => {
    if (!user) return needLogin();
    const has = words.includes(w);
    setWords((ws) => (has ? ws.filter((x) => x !== w) : [...ws, w]));
    try {
      await api(`/me/words/${encodeURIComponent(w)}`, { method: has ? "DELETE" : "PUT" });
    } catch {
      setWords((ws) => (has ? [...ws, w] : ws.filter((x) => x !== w)));
      setNotice("Couldn't save that word. Please try again.");
    }
  };

  const entry = VOCAB.find((v) => v.word === selected);
  const progress = time / p.seconds;

  return (
    <>
      <Nav variant="app" />
      <main className={s.main}>
        <nav className={s.crumbs} aria-label="Breadcrumb">
          <Link href="/podcasts">← Podcasts</Link>
          <span>/</span>
          <span>{p.topic}</span>
        </nav>

        <div className={s.layout}>
          <div className={s.primary}>
            <section className={s.player} aria-label="Player">
              {element}
              <Cover tone={p.tone} src={p.cover} className={s.cover} bare>
                {!p.cover && <span className={s.disc} />}
              </Cover>
              <div className={s.info}>
                <div className={s.tags}>
                  <span>{p.topic}</span>
                  <span>{formatMinutes(p.seconds)}</span>
                  <span className={s.level}>EN · {p.level}</span>
                </div>
                <h1 className={s.title}>{p.title}</h1>
                <p className={s.author}>
                  <span className={s.ava}>{p.author[0]}</span>
                  {p.authorId ? <Link href={`/u/${p.authorId}`}>{p.author}</Link> : p.author} · {p.university}
                </p>

                <div
                  className={s.wave}
                  role="slider"
                  tabIndex={0}
                  aria-label="Seek"
                  aria-valuemin={0}
                  aria-valuemax={p.seconds}
                  aria-valuenow={Math.round(time)}
                  aria-valuetext={`${formatTime(time)} of ${formatTime(p.seconds)}`}
                  onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    seek(((e.clientX - r.left) / r.width) * p.seconds);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") seek(time + 5);
                    if (e.key === "ArrowLeft") seek(time - 5);
                  }}
                >
                  {BARS.map((h, i) => (
                    <i key={i} style={{ height: h }} className={i / BARS.length < progress ? s.done : undefined} />
                  ))}
                </div>
                <div className={s.times}>
                  <span>{formatTime(time)}</span>
                  <span>{formatTime(p.seconds)}</span>
                </div>

                <div className={s.controls}>
                  <button type="button" className={s.round} onClick={() => seek(time - 15)} aria-label="Back 15 seconds">
                    −15
                  </button>
                  <button type="button" className={cn(s.round, s.playBtn)} onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
                    {playing ? "❚❚" : "▶"}
                  </button>
                  <button type="button" className={s.round} onClick={() => seek(time + 15)} aria-label="Forward 15 seconds">
                    +15
                  </button>
                  <button type="button" className={s.pill} onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])} aria-label={`Speed ${speed}x`}>
                    {speed}×
                  </button>
                  <span className={s.spacer} />
                  <button type="button" className={cn(s.pill, s.like, p.liked && s.pressed)} aria-pressed={p.liked} onClick={() => toggleFlag("like")}>
                    ♥ {p.likes}
                  </button>
                  <button type="button" className={cn(s.pill, p.saved && s.pressed)} aria-pressed={p.saved} onClick={() => toggleFlag("save")}>
                    {p.saved ? "Saved ✓" : "Save"}
                  </button>
                </div>
                {notice && (
                  <p role="alert" className={s.notice}>
                    {notice}
                  </p>
                )}
              </div>
            </section>

            <section className={s.transcript} aria-label="Transcript">
              <div className={s.tHead}>
                <h2>Transcript</h2>
                <div className={s.tabs} role="group" aria-label="Language">
                  <button type="button" className={cn(lang === "en" && s.tabOn)} aria-pressed={lang === "en"} onClick={() => setLang("en")}>
                    English
                  </button>
                  <button type="button" className={cn(lang === "ru" && s.tabOn)} aria-pressed={lang === "ru"} onClick={() => setLang("ru")}>
                    Русский
                  </button>
                </div>
              </div>
              <div className={s.lines} ref={listRef} onWheel={markTouched} onTouchMove={markTouched} onPointerDown={markTouched}>
                {TRANSCRIPT.map((l, i) => (
                  <div key={i} data-line={i} className={cn(s.line, i === active && s.activeLine)}>
                    <button type="button" className={s.stamp} onClick={() => seek(l.t)} aria-label={`Jump to ${formatTime(l.t)}`}>
                      {formatTime(l.t)}
                    </button>
                    <p>
                      {lang === "ru"
                        ? l.ru || "No translation yet"
                        : (vocabRe ? l.text.split(vocabRe) : [l.text]).map((part, k) =>
                            VOCAB.some((v) => v.word.toLowerCase() === part.toLowerCase()) ? (
                              <button
                                key={k}
                                type="button"
                                className={cn(s.word, words.includes(part.toLowerCase()) && s.known)}
                                onClick={() => setSelected(part.toLowerCase())}
                              >
                                {part}
                              </button>
                            ) : (
                              <Fragment key={k}>{part}</Fragment>
                            ),
                          )}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className={s.side}>
            <section className={s.vocab} aria-label="Vocabulary">
              <span className={s.hand}>your word list</span>
              <h2>Words from this episode</h2>
              {entry && (
                <div className={s.detail} role="status">
                  <b>{entry.word}</b>
                  <span>{entry.ipa}</span>
                  <p>{entry.definition}</p>
                </div>
              )}
              {!VOCAB.length && <p className={s.saved}>No vocabulary for this episode yet.</p>}
              <ul>
                {VOCAB.map((v) => {
                  const has = words.includes(v.word);
                  return (
                    <li key={v.word} className={cn(s.entry, selected === v.word && s.entrySel)}>
                      <button type="button" className={s.entryMain} onClick={() => setSelected(v.word)}>
                        <b>{v.word}</b>
                        <span>{v.ipa}</span>
                        <em>{v.ru}</em>
                      </button>
                      <button type="button" className={cn(s.add, has && s.added)} onClick={() => toggleWord(v.word)} aria-pressed={has} aria-label={has ? `Remove ${v.word}` : `Save ${v.word}`}>
                        {has ? "✓" : "+"}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className={s.saved}>
                {words.length} {words.length === 1 ? "word" : "words"} saved
              </p>
            </section>

            <section className={s.about}>
              <h2>About this episode</h2>
              <p>{p.description}</p>
            </section>

            <h2 className={s.moreTitle}>Listen next</h2>
            {others.map((o) => (
              <PodcastCard key={o.id} podcast={o} />
            ))}
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}

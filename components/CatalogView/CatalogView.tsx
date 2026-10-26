"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import cn from "clsx";
import Nav from "@/components/Nav/Nav";
import Footer from "@/components/Footer/Footer";
import PodcastCard from "@/components/PodcastCard/PodcastCard";
import Cover from "@/components/Cover/Cover";
import FilterRow from "@/components/FilterRow/FilterRow";
import Select from "@/components/Select/Select";
import { usePlayback } from "@/hooks/usePlayback";
import { api, errorMessage, type PodcastPage } from "@/lib/api";
import { LEVELS, TOPICS, formatTime, type Level, type Podcast, type Topic } from "@/lib/data";
import s from "./CatalogView.module.scss";

type Sort = "new" | "popular" | "liked";
const PAGE = 6;

export default function CatalogView() {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<Level | "All">("All");
  const [topic, setTopic] = useState<Topic | "All">("All");
  const [sort, setSort] = useState<Sort>("new");
  const [items, setItems] = useState<Podcast[]>([]);
  const [total, setTotal] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");
  const [more, setMore] = useState(false);
  const [now, setNow] = useState<Podcast | null>(null);
  const requestId = useRef(0);

  // Пока ключ загруженных данных не совпал с текущими фильтрами, показываем «Loading…»
  const key = JSON.stringify([query, level, topic, sort]);
  const status = error ? "error" : loadedKey === key ? "ready" : "loading";

  // Поиск отправляем с небольшой задержкой, чтобы не слать запрос на каждую букву
  useEffect(() => {
    const id = setTimeout(() => setQuery(q), 300);
    return () => clearTimeout(id);
  }, [q]);

  const load = async (offset: number) => {
    const my = ++requestId.current;
    const params = new URLSearchParams({ sort, limit: String(PAGE), offset: String(offset) });
    if (query.trim()) params.set("search", query.trim());
    if (level !== "All") params.set("level", level);
    if (topic !== "All") params.set("topic", topic);
    try {
      const page = await api<PodcastPage>(`/podcasts?${params}`);
      if (my !== requestId.current) return; // пришёл устаревший ответ
      setItems((prev) => (offset ? [...prev, ...page.items] : page.items));
      setTotal(page.total);
      setError("");
      setLoadedKey(key);
    } catch (e) {
      if (my !== requestId.current) return;
      setError(errorMessage(e));
    } finally {
      if (my === requestId.current) setMore(false);
    }
  };

  // Любое изменение фильтров начинает список заново
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, level, topic, sort]);

  const clear = () => {
    setQ("");
    setQuery("");
    setLevel("All");
    setTopic("All");
  };

  return (
    <>
      <Nav variant="app" />
      <main className={s.main}>
        <div className={s.head}>
          <h1 className={s.h1}>Podcasts</h1>
          <span className={s.hand}>listen to what the guys recorded</span>
        </div>

        <div className={s.search}>
          <label className={s.searchBox}>
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Search by title, author or university…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search episodes"
            />
          </label>
          <Select
            variant="pill"
            className={s.sort}
            aria-label="Sort by"
            value={sort}
            onChange={(v) => setSort(v as Sort)}
            options={[
              { value: "new", label: "Newest first" },
              { value: "popular", label: "Most played" },
              { value: "liked", label: "Most liked" },
            ]}
          />
        </div>

        <FilterRow label="Level">
          {(["All", ...LEVELS] as const).map((l) => (
            <button key={l} type="button" className={cn(s.chip, level === l && s.on)} aria-pressed={level === l} onClick={() => setLevel(l)}>
              {l}
            </button>
          ))}
        </FilterRow>
        <FilterRow label="Topic">
          {(["All", ...TOPICS] as const).map((t) => (
            <button key={t} type="button" className={cn(s.chip, topic === t && s.on)} aria-pressed={topic === t} onClick={() => setTopic(t)}>
              {t}
            </button>
          ))}
        </FilterRow>

        <p className={s.count} aria-live="polite">
          {status === "ready" ? `${total} ${total === 1 ? "episode" : "episodes"}` : status === "loading" ? "Loading…" : ""}
        </p>

        {status === "error" ? (
          <div className={s.empty}>
            <p className={s.emptyTitle}>Couldn’t load episodes</p>
            <p>{error}</p>
            <button type="button" className={s.chip} onClick={() => load(0)}>
              Try again
            </button>
          </div>
        ) : status === "ready" && !items.length ? (
          <div className={s.empty}>
            <p className={s.emptyTitle}>Nothing found</p>
            <p>Try another word or clear the filters.</p>
            <button type="button" className={s.chip} onClick={clear}>
              Clear filters
            </button>
          </div>
        ) : (
          <div className={cn(s.grid, status === "loading" && s.loading)}>
            {items.map((p) => (
              <PodcastCard key={p.id} podcast={p} onPlay={setNow} />
            ))}
          </div>
        )}

        {status === "ready" && items.length < total && (
          <div className={s.more}>
            <button
              type="button"
              className={s.moreBtn}
              disabled={more}
              onClick={() => {
                setMore(true);
                void load(items.length);
              }}
            >
              {more ? "Loading…" : "Show more"}
            </button>
          </div>
        )}
      </main>
      <Footer />
      {now && <MiniPlayer key={now.id} podcast={now} onClose={() => setNow(null)} />}
    </>
  );
}

function MiniPlayer({ podcast: p, onClose }: { podcast: Podcast; onClose: () => void }) {
  const { playing, time, toggle, element } = usePlayback(p);

  // Запускаем сразу: пользователь только что нажал Play на карточке
  useEffect(() => {
    toggle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={s.mini} role="region" aria-label="Now playing">
      {element}
      <Cover tone={p.tone} src={p.cover} className={s.miniCover} />
      <div className={s.miniInfo}>
        <Link href={`/podcasts/${p.id}`} className={s.miniTitle}>
          {p.title}
        </Link>
        <span className={s.miniAuthor}>{p.author}</span>
      </div>
      <button type="button" className={s.miniPlay} onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
        {playing ? "❚❚" : "▶"}
      </button>
      <div className={s.track} aria-hidden="true">
        <i style={{ width: `${(time / p.seconds) * 100}%` }} />
      </div>
      <span className={s.miniTime}>
        {formatTime(time)} / {formatTime(p.seconds)}
      </span>
      <button type="button" className={s.miniClose} onClick={onClose} aria-label="Close player">
        ✕
      </button>
    </div>
  );
}

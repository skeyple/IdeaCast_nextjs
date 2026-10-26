"use client";

import { Suspense, useEffect, useState } from "react";
import EpisodeView from "@/components/EpisodeView/EpisodeView";
import NotFound from "@/app/not-found";
import Nav from "@/components/Nav/Nav";
import { api, ApiError, type PodcastPage } from "@/lib/api";
import type { Podcast, TranscriptLine, VocabEntry } from "@/lib/data";
import { usePathId } from "@/hooks/usePathId";

interface Data {
  podcast: Podcast;
  transcript: TranscriptLine[];
  vocab: VocabEntry[];
  others: Podcast[];
}

type State = { id: number | null; data: Data | null; status: "loading" | "ready" | "missing" | "error" };

// Выпуск грузится в браузере: данные зависят от пользователя (лайки, черновики)
export default function EpisodeLoader() {
  const id = usePathId("podcasts");
  const [state, setState] = useState<State>({ id, data: null, status: "loading" });

  useEffect(() => {
    if (id === null) return;
    let alive = true;
    (async () => {
      try {
        const [podcast, transcript, vocab, list] = await Promise.all([
          api<Podcast>(`/podcasts/${id}`),
          api<TranscriptLine[]>(`/podcasts/${id}/transcript`),
          api<VocabEntry[]>(`/podcasts/${id}/vocab`),
          api<PodcastPage>(`/podcasts?limit=12`).catch(() => ({ total: 0, items: [] as Podcast[] })),
        ]);
        // Сначала выпуски того же уровня
        const rest = list.items.filter((o) => o.id !== podcast.id);
        const others = [...rest.filter((o) => o.level === podcast.level), ...rest.filter((o) => o.level !== podcast.level)].slice(0, 2);
        if (alive) {
          document.title = `${podcast.title} · IdeaCast`;
          setState({ id, data: { podcast, transcript, vocab, others }, status: "ready" });
        }
      } catch (e) {
        if (alive) setState({ id, data: null, status: e instanceof ApiError && e.status === 404 ? "missing" : "error" });
      }
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  if (id === null || (state.id === id && state.status === "missing")) return <NotFound />;
  if (state.id === id && state.status === "ready" && state.data) {
    // key: при переходе на другой выпуск состояние плеера создаётся заново
    return (
      <Suspense>
        <EpisodeView key={id} {...state.data} />
      </Suspense>
    );
  }
  return (
    <>
      <Nav variant="app" />
      <main style={{ padding: "80px 20px", textAlign: "center" }}>
        {state.id === id && state.status === "error" ? "Couldn’t load the episode. Please try again." : "Loading…"}
      </main>
    </>
  );
}

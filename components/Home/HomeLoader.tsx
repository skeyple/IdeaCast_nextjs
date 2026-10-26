"use client";

import { useEffect, useState } from "react";
import Home from "@/components/Home/Home";
import { api, type PodcastPage } from "@/lib/api";
import type { Podcast } from "@/lib/data";

// Свежие выпуски подгружаются в браузере; если API недоступен, главная всё равно открывается
export default function HomeLoader() {
  const [featured, setFeatured] = useState<Podcast[]>([]);
  const [stats, setStats] = useState<{ creators: number; episodes: number } | null>(null);
  useEffect(() => {
    api<PodcastPage>("/podcasts?limit=4")
      .then((p) => setFeatured(p.items))
      .catch(() => {});
    api<{ creators: number; episodes: number }>("/stats")
      .then(setStats)
      .catch(() => {});
  }, []);
  return <Home featured={featured} stats={stats} />;
}

"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import cn from "clsx";
import { Logo, IconSearch, IconMenu } from "./icons.tsx";
import { Podcast, INITIAL_DATA } from "./types";
import PodcastItem from "./_components/PodcastItem";
import Player from "./_components/Player";
import styles from "./Podcasts.module.scss";
import PageTransition from "@/components/PageTransition/PageTransition.tsx";

const Podcasts: React.FC = () => {
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState<"date" | "most_played" | "most_liked">("date");
  const [podcasts, setPodcasts] = useState<Podcast[]>(INITIAL_DATA);
  const [search, setSearch] = useState("");
  const [activePodcast, setActivePodcast] = useState<Podcast | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const handleToggleLike = useCallback((id: number) => {
    setPodcasts(prev => prev.map(p => p.id === id ? { ...p, isLike: !p.isLike } : p));
  }, []);

  const handleSelect = useCallback((id: number) => {
    const pod = podcasts.find(p => p.id === id) ?? null;
    setActivePodcast(pod);
  }, [podcasts]);

  const filtered = podcasts.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.author.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    const listElement = listRef.current;
    if (!listElement) return;
    let rafId: number;

    const updateMask = (el: HTMLElement) => {
      const isBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 10;
      const isTop = el.scrollTop < 10;
      const top = isTop ? "0%" : "15%";
      const bottom = isBottom ? "100%" : "85%";
      const mask = `linear-gradient(to bottom, transparent 0%, black ${top}, black ${bottom}, transparent 100%)`;
      el.style.webkitMaskImage = mask;
      el.style.maskImage = mask;
    };

    const update = () => {
      updateMask(listElement);
      const items = Array.from(listElement.querySelectorAll<HTMLElement>(`.${styles.item}`));
      const listRect = listElement.getBoundingClientRect();
      const EDGE = 100;
      const topEdge = listRect.top + EDGE;
      const bottomEdge = listRect.bottom - EDGE;
      const isBottom = listElement.scrollHeight - listElement.scrollTop - listElement.clientHeight < 5;
      const isTop = listElement.scrollTop < 2;

      items.forEach(item => {
        const r = item.getBoundingClientRect();
        const center = r.top + r.height / 4;
        let scale = 1, opacity = 1, blur = 0;

        if (!isTop && center < topEdge) {
          const progress = Math.min(1, Math.max(0, (center - listRect.top) / EDGE));
          scale = 0.93 + progress * 0.07;
          opacity = 0.8 + progress * 0.2;
          blur = (1 - progress) * 3;
        } else if (!isBottom && center > bottomEdge) {
          const progress = Math.min(1, Math.max(0, (listRect.bottom - center) / EDGE));
          scale = 0.93 + progress * 0.07;
          opacity = 0.8 + progress * 0.2;
          blur = (1 - progress) * 3;
        }

        item.style.transform = `scale(${scale})`;
        item.style.opacity = `${opacity}`;
        item.style.filter = `blur(${blur}px)`;
      });
    };

    const handleScroll = () => { cancelAnimationFrame(rafId); rafId = requestAnimationFrame(update); };
    listElement.addEventListener("scroll", handleScroll, { passive: true });
    update();
    return () => { listElement.removeEventListener("scroll", handleScroll); cancelAnimationFrame(rafId); };
  }, [filtered]);

  return (
    <PageTransition>
      <div id={"podcast-page"} className={styles.background}>
        <div className={styles.page}>
          <div className={styles.logo}><Logo /></div>

          <div className={cn(styles.panel, { [styles.panelWithPlayer]: !!activePodcast })}>
            <div className={styles.controls}>
              <div style={{ position: "relative" }}>
                <div className={styles.filterBtn}>
                  <div className={styles.content} onClick={() => setFilterOpen(p => !p)}>
                    <span>filters</span>
                    <IconMenu isOpen={filterOpen} w={24} h={24} />
                  </div>
                  {filterOpen && (
                    <div className={styles.optionsWrap}>
                      <div className={styles.sep} />
                      <div className={styles.options}>
                        {(["date", "most_played", "most_liked"] as const).map(x => (
                          <div className={styles.itemOption} onClick={() => setSortBy(x)} key={x}>
                            <div className={styles.titleItem}>{x.replace("_", " ")}</div>
                            <div className={cn(styles.selItem, { [styles.active]: sortBy === x })} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className={cn(styles.searchWrap, { [styles.blurred]: filterOpen })}>
                <input
                  className={styles.searchInput}
                  placeholder="find your podcast here"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
                <div className={styles.searchIcon}><IconSearch w={22} h={22} /></div>
              </div>
            </div>
            <div className={cn(styles.listWrap, { [styles.blurred]: filterOpen })} ref={listRef}>
              <div className={styles.list}>
                {filtered.length > 0
                  ? filtered.map(p => (
                    <PodcastItem
                      key={p.id}
                      {...p}
                      onToggleLike={handleToggleLike}
                      onSelect={handleSelect}
                      isPlaying={activePodcast?.id === p.id}
                    />
                  ))
                  : <div className={styles.empty}>nothing found</div>
                }
              </div>
            </div>
          </div>
          <Player podcast={activePodcast} onClose={() => setActivePodcast(null)} />
        </div>
      </div>
    </PageTransition>
  );
};

export default Podcasts;
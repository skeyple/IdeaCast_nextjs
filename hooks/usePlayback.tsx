"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";

interface Source {
  id: number;
  seconds: number;
  hasAudio: boolean;
}

// Воспроизведение: настоящее через <audio>, если файл есть, иначе имитация таймером (демо-выпуски без звука)
export function usePlayback(p: Source) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const counted = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [speed, setSpeedState] = useState(1);

  useEffect(() => {
    if (p.hasAudio || !playing) return;
    const id = setInterval(() => {
      setTime((t) => {
        const next = t + speed;
        if (next >= p.seconds) {
          setPlaying(false);
          return p.seconds;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [p.hasAudio, p.seconds, playing, speed]);

  // Прослушивание считаем один раз за открытую страницу
  const countPlay = useCallback(() => {
    if (counted.current) return;
    counted.current = true;
    api(`/podcasts/${p.id}/play`, { method: "POST" }).catch(() => {});
  }, [p.id]);

  const toggle = useCallback(() => {
    const el = audioRef.current;
    if (p.hasAudio && el) {
      if (el.paused) {
        el.play().catch(() => setPlaying(false));
        countPlay();
      } else el.pause();
      return;
    }
    setPlaying((v) => {
      if (!v) countPlay();
      return !v;
    });
  }, [p.hasAudio, countPlay]);

  const seek = useCallback(
    (t: number) => {
      const next = Math.max(0, Math.min(p.seconds, t));
      if (audioRef.current && p.hasAudio) audioRef.current.currentTime = next;
      setTime(next);
    },
    [p.hasAudio, p.seconds],
  );

  const setSpeed = useCallback((v: number) => {
    setSpeedState(v);
    if (audioRef.current) audioRef.current.playbackRate = v;
  }, []);

  const element = p.hasAudio ? (
    <audio
      ref={audioRef}
      src={`/api/podcasts/${p.id}/audio`}
      preload="metadata"
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onEnded={() => setPlaying(false)}
      onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
    />
  ) : null;

  return { playing, time, speed, toggle, seek, setSpeed, element };
}

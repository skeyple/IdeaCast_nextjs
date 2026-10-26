import Link from "next/link";
import Cover from "@/components/Cover/Cover";
import { formatMinutes, type Podcast } from "@/lib/data";
import s from "./PodcastCard.module.scss";

interface Props {
  podcast: Podcast;
  onPlay?: (p: Podcast) => void;
}

export default function PodcastCard({ podcast: p, onPlay }: Props) {
  return (
    <article className={s.card}>
      <Link href={`/podcasts/${p.id}`} className={s.link} aria-label={`Open episode: ${p.title}`} />
      <Cover tone={p.tone} src={p.cover} className={s.cover}>
        <span className={s.tags}>
          <span className={s.tag}>{p.level}</span>
          <span className={s.tag}>{p.topic}</span>
        </span>
      </Cover>
      <h3 className={s.title}>{p.title}</h3>
      <p className={s.author}>
        {p.author} · {p.university}
      </p>
      <div className={s.meta}>
        <span>{formatMinutes(p.seconds)}</span>
        {onPlay ? (
          <button type="button" className={s.play} onClick={() => onPlay(p)} aria-label={`Play ${p.title}`}>
            ▶ Play
          </button>
        ) : (
          <span className={s.likes}>♥ {p.likes}</span>
        )}
      </div>
    </article>
  );
}

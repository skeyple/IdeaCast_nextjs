"use client";

import { useState } from "react";
import Link from "next/link";
import cn from "clsx";
import Nav from "@/components/Nav/Nav";
import Footer from "@/components/Footer/Footer";
import Button from "@/components/Button/Button";
import PodcastCard from "@/components/PodcastCard/PodcastCard";
import type { Podcast, PublicProfile, VocabEntry, WallSection } from "@/lib/data";
import s from "./ProfileView.module.scss";

const TITLES: Record<WallSection["key"], string> = {
  episodes: "Episodes",
  saved: "Saved episodes",
  liked: "Liked episodes",
  words: "Words they are learning",
};

const EMPTY: Record<WallSection["key"], string> = {
  episodes: "No published episodes yet.",
  saved: "Nothing saved yet.",
  liked: "No likes yet.",
  words: "No words yet.",
};

const formatJoined = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "long", year: "numeric" });

export default function ProfileView({ profile }: { profile: PublicProfile }) {
  const { user, own, wallEnabled, sections } = profile;
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${location.origin}/u/${user.id}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Буфер обмена недоступен (например, не https): ссылка и так есть в адресной строке
    }
  };

  return (
    <>
      <Nav variant="app" />
      <main className={s.main}>
        <section className={s.head}>
          <span className={s.ava} aria-hidden="true">
            {user.name[0]?.toUpperCase()}
          </span>
          <div className={s.info}>
            <h1 className={s.name}>{user.name}</h1>
            <p className={s.meta}>
              {user.university || "University not set"} · joined {formatJoined(user.joined)}
            </p>
            {user.bio && <p className={s.bio}>{user.bio}</p>}
          </div>
          <div className={s.actions}>
            {own && (
              <Button href="/settings" variant="sun" size="sm">
                Edit profile
              </Button>
            )}
            <Button variant="paper" size="sm" onClick={copyLink}>
              {copied ? "Link copied ✓" : "Copy link"}
            </Button>
          </div>
        </section>

        {own && !wallEnabled && (
          <p className={s.notice}>
            Your wall is hidden: visitors see only your name and university. <Link href="/settings">Change in settings</Link>
          </p>
        )}

        {!own && !wallEnabled && (
          <div className={s.empty}>
            <p>{user.name} keeps the wall private.</p>
          </div>
        )}

        {sections.map((sec) => (
          <section key={sec.key} className={s.section} aria-label={TITLES[sec.key]}>
            <div className={s.secHead}>
              <h2>{TITLES[sec.key]}</h2>
              {own && (
                <span className={cn(s.vis, !(wallEnabled && sec.visible) && s.hidden)}>
                  {wallEnabled && sec.visible ? "Visible to everyone" : "Only you see this"}
                </span>
              )}
            </div>
            {!sec.items.length ? (
              <p className={s.muted}>{EMPTY[sec.key]}</p>
            ) : sec.key === "words" ? (
              <ul className={s.words}>
                {(sec.items as VocabEntry[]).map((w) => (
                  <li key={w.word} className={s.word}>
                    <b>{w.word}</b> <span className={s.ipa}>{w.ipa}</span>
                    <p className={s.ru}>{w.ru}</p>
                    {!!w.podcasts?.length && (
                      <p className={s.from}>
                        From: <Link href={`/podcasts/${w.podcasts[0].id}?word=${encodeURIComponent(w.word)}`}>{w.podcasts[0].title}</Link>
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <div className={s.grid}>
                {(sec.items as Podcast[]).map((p) => (
                  <PodcastCard key={p.id} podcast={p} />
                ))}
              </div>
            )}
          </section>
        ))}
      </main>
      <Footer />
    </>
  );
}

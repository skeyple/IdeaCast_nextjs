import Nav from "@/components/Nav/Nav";
import Button from "@/components/Button/Button";
import Footer from "@/components/Footer/Footer";
import PodcastCard from "@/components/PodcastCard/PodcastCard";
import type { Podcast } from "@/lib/data";
import s from "./Home.module.scss";

const MARQUEE = ["recorded in the dorm", "edited on a laptop", "no producers", "by students, for students"];

const STEPS = [
  { n: "1", tone: s.mint, title: "Sign up", text: "Use your student email or a social account. It takes about a minute." },
  { n: "2", tone: s.lilac, title: "Upload your audio", text: "Drop a file, add a cover, a level and a transcript. We prepare the page." },
  { n: "3", tone: s.pink, title: "Get heard", text: "Your episode lands in the catalog. Listeners can like it and save your words." },
];

const FEATURES = [
  { title: "Read along", text: "A transcript that follows the audio. Click any line to jump to it.", tone: s.sun },
  { title: "Save new words", text: "Tap a highlighted word to see its meaning and add it to your list.", tone: s.mint },
  { title: "Pick your level", text: "Filter episodes from A2 to C1 and listen at a speed that suits you.", tone: s.pink },
];

// Блок команды пока скрыт
const SHOW_TEAM = false;

const TEAM = [
  { initial: "M", name: "Maxim", role: "Development", tone: s.tomato, tilt: -2 },
  { initial: "A", name: "Alina", role: "Design", tone: s.pink, tilt: 1.5 },
  { initial: "I", name: "Ivan", role: "Sound & editing", tone: s.mint, tilt: -1.5 },
  { initial: "S", name: "Sofia", role: "Editor", tone: s.lilac, tilt: 2 },
];

const WAVE = [14, 28, 40, 22, 48, 30, 18, 44, 26, 36, 16, 32, 42, 20, 12, 30, 24, 38, 18, 28];

export default function Home({ featured, stats }: { featured: Podcast[]; stats: { creators: number; episodes: number } | null }) {
  const loop = [...MARQUEE, ...MARQUEE];

  return (
    <>
      <Nav variant="guest" />
      <main>
        <section className={s.hero}>
          <div className={s.heroText}>
            <span className={s.note}>✎ made by students</span>
            <h1 className={s.h1}>Real English podcasts, recorded by students — for students</h1>
            <p className={s.lead}>
              Listen to real voices from dorms and campuses, read the transcript, save new words and publish your own
              episode. No studio. No producers.
            </p>
            <div className={s.ctas}>
              <Button href="/podcasts">Start listening</Button>
              <Button href="/upload" variant="paper">
                Upload your episode
              </Button>
            </div>
            {stats && (
              <dl className={s.stats}>
                {[
                  [stats.creators, "student creators"],
                  [stats.episodes, "episodes"],
                ].map(([n, l]) => (
                  <div key={l}>
                    <dt>{n}</dt>
                    <dd>{l}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div className={s.collage} aria-hidden="true">
            <div className={s.player}>
              <div className={s.cover}>
                <span />
                <span />
                <span />
              </div>
              <p className={s.playerTitle}>How I survived exam season without losing my mind</p>
              <p className={s.playerMeta}>Anna · 2nd year · 24 min</p>
              <div className={s.wave}>
                {WAVE.map((h, i) => (
                  <i key={i} style={{ height: h }} className={i < 9 ? s.on : undefined} />
                ))}
              </div>
              <div className={s.playerRow}>
                <span className={s.playBtn}>▶ Play</span>
                <span>06:12 / 24:05</span>
              </div>
              <span className={s.stickerPink}>
                made by
                <br />
                students
              </span>
              <span className={s.stickerMint}>new episode</span>
              <span className={s.star} />
            </div>
          </div>
        </section>

        <div className={s.marquee} aria-hidden="true">
          <div className={s.track}>
            {loop.map((t, i) => (
              <span key={i}>{t} •</span>
            ))}
            {loop.map((t, i) => (
              <span key={`b${i}`}>{t} •</span>
            ))}
          </div>
        </div>

        <section className={s.section} id="how">
          <div className={s.head}>
            <h2 className={s.h2}>How it works</h2>
            <span className={s.hand}>just three steps ↓</span>
          </div>
          <ol className={s.steps}>
            {STEPS.map((st) => (
              <li key={st.n} className={s.step}>
                <span className={`${s.num} ${st.tone}`}>{st.n}</span>
                <h3>{st.title}</h3>
                <p>{st.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.section}>
          <div className={s.head}>
            <h2 className={s.h2}>Built for learning English</h2>
          </div>
          <div className={s.features}>
            {FEATURES.map((f) => (
              <div key={f.title} className={`${s.feature} ${f.tone}`}>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={s.section}>
          <div className={`${s.head} ${s.headSplit}`}>
            <div>
              <span className={s.hand}>fresh from the guys</span>
              <h2 className={s.h2}>New episodes</h2>
            </div>
            <Button href="/podcasts" variant="paper" size="sm">
              All podcasts →
            </Button>
          </div>
          {featured.length ? (
            <div className={s.grid}>
              {featured.map((p) => (
                <PodcastCard key={p.id} podcast={p} />
              ))}
            </div>
          ) : (
            <p className={s.hand}>New episodes are on their way — check back soon.</p>
          )}
        </section>

        {SHOW_TEAM && (
          <section className={s.team} id="team">
            <div className={s.teamInner}>
              <span className={s.handDark}>we are not a company, we are students</span>
              <h2 className={s.h2}>This site was made by student hands</h2>
              <ul className={s.people}>
                {TEAM.map((p) => (
                  <li key={p.name} className={s.person} style={{ transform: `rotate(${p.tilt}deg)` }}>
                    <span className={`${s.avatar} ${p.tone}`}>{p.initial}</span>
                    <h3>{p.name}</h3>
                    <p>{p.role}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section className={s.cta}>
          <span className={s.handDark}>got something to say?</span>
          <h2 className={s.ctaTitle}>Record an episode — we will publish it</h2>
          <div className={s.ctas}>
            <Button href="/upload" variant="sun">
              Upload a podcast
            </Button>
            <Button href="/register" variant="paper">
              Create an account
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

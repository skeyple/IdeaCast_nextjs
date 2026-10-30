import Nav from "@/components/Nav/Nav";
import Button from "@/components/Button/Button";
import Footer from "@/components/Footer/Footer";
import PodcastCard from "@/components/PodcastCard/PodcastCard";
import type { Podcast } from "@/lib/data";
import s from "./Home.module.scss";

const MARQUEE = ["listen · read · learn", "student voices", "recorded in the dorm", "by students, for students"];

const STEPS = [
  { n: "01", title: "Sign up", text: "Use your student email or a social account. It takes about a minute." },
  { n: "02", title: "Upload your audio", text: "Drop a file, add a level and a transcript. We prepare the page." },
  { n: "03", title: "Get heard", text: "Your episode lands in the catalog. Listeners can like it and save your words." },
];

// Статичный пример карточки на главной: показывает, как выглядят выпуски, но не является списком
const SAMPLE = [
  { title: "Studying abroad: ISPU students…", host: "Name Surname", likes: "1.2K", min: "35 min" },
  { title: "My first internship: scary and awesome", host: "Dmitry Orlov", likes: "860", min: "28 min" },
  { title: "Your first hackathon: what to pack", host: "Roman Lebedev", likes: "540", min: "22 min" },
];

// Ссылки на соцсети: пока пусто — блок ссылок скрыт. Заполнить адресами проекта.
const SOCIAL: { label: string; href: string }[] = [
  { label: "VK group", href: "" },
  { label: "Telegram channel", href: "" },
  { label: "University website", href: "" },
];

function Heart() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s-7.5-4.6-9.5-9.2C1.3 8.6 3.2 5 6.8 5c2 0 3.5 1.1 5.2 3 1.7-1.9 3.2-3 5.2-3 3.6 0 5.5 3.6 4.3 6.8C19.5 16.4 12 21 12 21z" />
    </svg>
  );
}

export default function Home({ featured, stats }: { featured: Podcast[]; stats: { creators: number; episodes: number } | null }) {
  const loop = [...MARQUEE, ...MARQUEE];
  const links = SOCIAL.filter((l) => l.href);

  return (
    <>
      <Nav variant="guest" />
      <main>
        <section className={s.heroWrap}>
          <div className={s.hero}>
            <span className={s.watermark} aria-hidden="true">
              IdeaCast
            </span>
            <div className={s.heroText}>
              <span className={s.chip}>ideas worth learning</span>
              <h1 className={s.h1}>Podcasts recorded by students — for students</h1>
              <p className={s.lead}>
                Listen to real English, read the transcript, save new words and record your own episode.
              </p>
              <div className={s.ctas}>
                <Button href="/podcasts" variant="sun">
                  Listen now
                </Button>
                <Button href="/upload" variant="light">
                  Upload yours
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

            <div className={s.glass} role="img" aria-label="Example of how episodes look in the catalog">
              <div className={s.glassHead}>
                <span className={s.glassTitle}>latest episodes</span>
                <span className={s.example}>example</span>
              </div>
              {SAMPLE.map((p, i) => (
                <div key={p.title} className={`${s.row} ${i === 2 ? s.faded : ""}`} aria-hidden="true">
                  <div className={s.rowText}>
                    <b>{p.title}</b>
                    <span>podcast host — {p.host}</span>
                  </div>
                  <div className={s.rowMeta}>
                    <b>
                      {p.likes} <Heart />
                    </b>
                    <span>{p.min}</span>
                  </div>
                </div>
              ))}
              <p className={s.caption}>A preview of how episodes look. Open the catalog to find and play real ones.</p>
            </div>
          </div>
        </section>

        <div className={s.marquee} aria-hidden="true">
          <div className={s.track}>
            {loop.map((t, i) => (
              <span key={i} className={i % 2 ? s.accent : undefined}>
                {t}
              </span>
            ))}
            {loop.map((t, i) => (
              <span key={`b${i}`} className={i % 2 ? s.accent : undefined}>
                {t}
              </span>
            ))}
          </div>
        </div>

        <section className={s.idea} id="idea">
          <h2 className={s.ideaTitle}>
            the <em>idea</em> of the project
          </h2>
          <div className={s.ideaBody}>
            <div className={s.chat}>
              <b>— Hey, did you know?</b>
              <p>It would be nice to have a platform where students could practice English by talking about different topics.</p>
              <b>— Yeah, great idea!</b>
            </div>
            <p className={s.ideaText}>
              IdeaCast was made by students for other students to use. We think that learning English is actually fun
              and really interesting, and we want to show it — one real conversation at a time.
            </p>
          </div>
        </section>

        <section className={s.section} id="how">
          <h2 className={s.h2}>How it works</h2>
          <ol className={s.steps}>
            {STEPS.map((st) => (
              <li key={st.n} className={s.step}>
                <span className={s.num}>{st.n}</span>
                <h3>{st.title}</h3>
                <p>{st.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.section}>
          <div className={s.headSplit}>
            <h2 className={s.h2}>Fresh episodes</h2>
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
            <p className={s.empty}>New episodes are on their way — check back soon.</p>
          )}
        </section>

        <section className={s.about} id="about">
          <div className={s.aboutArt} aria-hidden="true">
            <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <rect x="44" y="12" width="32" height="56" rx="16" />
              <path d="M28 52a32 32 0 0 0 64 0M60 84v22M44 106h32" />
              <path d="M16 20l6 6M104 20l-6 6M10 44h8M102 44h8" />
            </svg>
          </div>
          <div className={s.aboutText}>
            <h2 className={s.aboutTitle}>about us</h2>
            <p>
              We are students of Ivanovo universities. We record, edit and publish English podcasts ourselves — so every
              episode sounds like a real conversation, not a textbook.
            </p>
          </div>
        </section>

        <section className={s.support} id="support">
          <div className={s.supportRow}>
            <div className={s.board}>you can support us!</div>
            <p>
              Listen to our podcasts, tell your friends about the project, take part in our activities and join our
              social media.
            </p>
          </div>
          {links.length > 0 && (
            <ul className={s.links}>
              {links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}

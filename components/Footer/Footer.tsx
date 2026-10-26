import Link from "next/link";
import Logo from "@/components/Logo/Logo";
import s from "./Footer.module.scss";

export default function Footer() {
  return (
    <footer className={s.footer}>
      <div className={s.inner}>
        <Logo light />
        <nav className={s.links} aria-label="Footer">
          <Link href="/podcasts">Podcasts</Link>
          <Link href="/upload">Upload</Link>
          <Link href="/login">Log in</Link>
        </nav>
        <p className={s.note}>Made by students with ♥ · idea-cast.online</p>
      </div>
    </footer>
  );
}

import Link from "next/link";
import LogoMark from "./LogoMark";
import s from "./Logo.module.scss";

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`${s.logo} ${light ? s.light : ""}`} aria-label="IdeaCast — home">
      <span className={s.mark}>
        <LogoMark light={light} />
      </span>
      IdeaCast
    </Link>
  );
}

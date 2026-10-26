import Link from "next/link";
import LogoMark from "./LogoMark";
import s from "./Logo.module.scss";

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`${s.logo} ${light ? s.light : ""}`} aria-label="IdeaCast — home">
      <span className={s.mark}>
        <LogoMark stroke={light ? "#fff4e3" : "#231a14"} size={36} />
      </span>
      IdeaCast
    </Link>
  );
}

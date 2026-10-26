import cn from "clsx";
import type { Tone } from "@/lib/data";
import s from "./Cover.module.scss";

interface Props {
  tone: Tone;
  className?: string;
  // Без декоративных колец — когда внутри своя графика
  bare?: boolean;
  // Загруженная картинка: если есть, показывается вместо колец
  src?: string | null;
  children?: React.ReactNode;
}

// Обложка: своя картинка или абстрактная (цветной фон и концентрические кольца)
export default function Cover({ tone, className, bare, src, children }: Props) {
  return (
    <div className={cn(s.cover, s[tone], className)} aria-hidden={children ? undefined : true}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img className={s.image} src={src} alt="" loading="lazy" decoding="async" />}
      {!bare && !src && <span className={s.ringBig} />}
      {!bare && !src && <span className={s.ringSmall} />}
      {children}
    </div>
  );
}

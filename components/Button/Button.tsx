import Link from "next/link";
import cn from "clsx";
import s from "./Button.module.scss";

interface Props {
  variant?: "primary" | "sun" | "paper" | "ink" | "light";
  size?: "md" | "sm";
  full?: boolean;
  href?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
  onClick?: () => void;
  children: React.ReactNode;
  "aria-label"?: string;
}

export default function Button({
  variant = "primary",
  size = "md",
  full,
  href,
  type = "button",
  className,
  children,
  ...rest
}: Props) {
  const cls = cn(s.btn, s[variant], s[size], full && s.full, className);
  if (href?.startsWith("/api/")) {
    // Запросы к API (например OAuth-редирект) уходят обычной навигацией браузера, не клиентским роутером
    return (
      <a href={href} className={cls} aria-label={rest["aria-label"]}>
        {children}
      </a>
    );
  }
  if (href) {
    return (
      <Link href={href} className={cls} aria-label={rest["aria-label"]}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={cls} {...rest}>
      {children}
    </button>
  );
}

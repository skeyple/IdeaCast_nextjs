"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import cn from "clsx";
import Logo from "@/components/Logo/Logo";
import Button from "@/components/Button/Button";
import { useAuth } from "@/components/AuthProvider/AuthProvider";
import s from "./Nav.module.scss";

interface Props {
  // guest — ссылки лендинга, app — ссылки внутренних страниц; кнопки справа зависят от того, вошёл ли пользователь
  variant?: "guest" | "app";
}

const GUEST_LINKS = [
  { href: "/podcasts", label: "Podcasts" },
  { href: "/#idea", label: "The idea" },
  { href: "/#about", label: "About us" },
  { href: "/#support", label: "Support" },
];

const APP_LINKS = [
  { href: "/podcasts", label: "Podcasts" },
  { href: "/library", label: "Library" },
  { href: "/upload", label: "Upload" },
];

export default function Nav({ variant = "guest" }: Props) {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  // Вошедший пользователь видит одно и то же меню на любой странице, включая главную
  const links = user || variant === "app" ? APP_LINKS : GUEST_LINKS;

  useEffect(() => {
    if (!menu) return;
    const close = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [menu]);

  const signOut = async () => {
    setMenu(false);
    setOpen(false);
    await logout();
    router.push("/");
  };

  return (
    <header className={s.header}>
      <div className={s.bar}>
        <Logo />
        <nav className={cn(s.links, user === undefined && variant === "guest" && s.pending)} aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={cn(s.link, pathname === l.href && s.active)}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className={cn(s.actions, user === undefined && s.pending)}>
          {user ? (
            <>
              <Button href="/upload" variant="sun" size="sm">
                + Upload
              </Button>
              <div className={s.profile} ref={menuRef}>
                <button type="button" className={s.avatar} aria-label="Account menu" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
                  {user.name[0].toUpperCase()}
                </button>
                {menu && (
                  <div className={s.menu} role="menu">
                    <p className={s.menuName}>{user.name}</p>
                    <p className={s.menuMeta}>
                      {user.university} · {user.email}
                    </p>
                    <Link href={`/u/${user.id}`} role="menuitem" className={s.menuItem} onClick={() => setMenu(false)}>
                      My profile
                    </Link>
                    <Link href="/library" role="menuitem" className={s.menuItem} onClick={() => setMenu(false)}>
                      My library
                    </Link>
                    <Link href="/settings" role="menuitem" className={s.menuItem} onClick={() => setMenu(false)}>
                      Settings
                    </Link>
                    <button type="button" role="menuitem" className={s.menuItem} onClick={signOut}>
                      Log out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Button href="/login" variant="paper" size="sm">
                Log in
              </Button>
              <Button href="/register" size="sm">
                Sign up
              </Button>
            </>
          )}
        </div>
        <button
          type="button"
          className={s.burger}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
      {open && (
        <>
          <div className={s.backdrop} onClick={() => setOpen(false)} aria-hidden="true" />
          <div className={s.drawer}>
            {links.map((l) => (
              <Link key={l.href} href={l.href} className={s.drawerLink} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            ))}
            <div className={s.drawerActions}>
              {user ? (
                <>
                  <p className={s.drawerUser}>
                    {user.name} · {user.university}
                  </p>
                  <Button href="/upload" variant="sun" full>
                    + Upload an episode
                  </Button>
                  <Button href={`/u/${user.id}`} variant="light" full>
                    My profile
                  </Button>
                  <Button href="/settings" variant="light" full>
                    Settings
                  </Button>
                  <Button variant="light" full onClick={signOut}>
                    Log out
                  </Button>
                </>
              ) : (
                <>
                  <Button href="/login" variant="light" full>
                    Log in
                  </Button>
                  <Button href="/register" variant="sun" full>
                    Sign up
                  </Button>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </header>
  );
}

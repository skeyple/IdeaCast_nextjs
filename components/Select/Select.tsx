"use client";

import { useEffect, useId, useRef, useState } from "react";
import cn from "clsx";
import s from "./Select.module.scss";

export interface Option {
  value: string;
  label: string;
}

interface Props {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  // pill — круглый, для панели каталога; field — как поле формы
  variant?: "pill" | "field";
  placeholder?: string;
  id?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  className?: string;
}

// Собственный выпадающий список: нативный нельзя оформить, а этот ещё и управляется с клавиатуры
export default function Select({ options, value, onChange, variant = "field", placeholder, id, className, ...aria }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const selected = options.findIndex((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  // Активный пункт всегда виден внутри прокручиваемого списка
  useEffect(() => {
    if (open) rootRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const openList = () => {
    setActive(Math.max(selected, 0));
    setOpen(true);
  };

  const pick = (i: number) => {
    onChange(options[i].value);
    setOpen(false);
    rootRef.current?.querySelector("button")?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((a) => Math.min(a + 1, options.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((a) => Math.max(a - 1, 0));
        break;
      case "Home":
        e.preventDefault();
        setActive(0);
        break;
      case "End":
        e.preventDefault();
        setActive(options.length - 1);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        pick(active);
        break;
      case "Escape":
        e.preventDefault();
        setOpen(false);
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  };

  return (
    <div ref={rootRef} className={cn(s.root, s[variant], className)} onKeyDown={onKeyDown}>
      <button
        type="button"
        id={id}
        className={cn(s.trigger, open && s.open, selected < 0 && s.placeholder)}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={aria["aria-label"]}
        aria-invalid={aria["aria-invalid"]}
        onClick={() => (open ? setOpen(false) : openList())}
      >
        <span className={s.value}>{selected >= 0 ? options[selected].label : placeholder}</span>
        <span className={s.chevron} aria-hidden="true">
          ▾
        </span>
      </button>
      {open && (
        <ul id={listId} className={s.list} role="listbox" aria-label={aria["aria-label"]}>
          {options.map((o, i) => (
            <li
              key={o.value}
              data-i={i}
              role="option"
              aria-selected={i === selected}
              className={cn(s.option, i === active && s.active, i === selected && s.selected)}
              onPointerEnter={() => setActive(i)}
              onClick={() => pick(i)}
            >
              {o.label}
              {i === selected && <span aria-hidden="true">✓</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import cn from "clsx";
import s from "./FilterRow.module.scss";

interface Props {
  label: string;
  children: React.ReactNode;
}

// Строка фильтров с горизонтальной прокруткой:
// тач — обычный свайп, ПК — перетаскивание мышью, стрелки и затухание по краям
export default function FilterRow({ label, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  const drag = useRef({ active: false, moved: false, x: 0, scroll: 0 });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdges({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update]);

  const scrollBy = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.7, behavior: "smooth" });

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = { active: true, moved: false, x: e.clientX, scroll: ref.current?.scrollLeft ?? 0 };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.active || !ref.current) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) d.moved = true;
    if (d.moved) ref.current.scrollLeft = d.scroll - dx;
  };

  const endDrag = () => {
    drag.current.active = false;
  };

  // После перетаскивания клик по чипу не должен срабатывать
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved) {
      e.stopPropagation();
      e.preventDefault();
      drag.current.moved = false;
      return;
    }
    // Выбранный чип подкатываем в видимую область
    (e.target as HTMLElement).closest("button")?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  };

  return (
    <div className={s.row} role="group" aria-label={label}>
      <span className={s.label}>{label}</span>
      <div className={s.wrap}>
        <button type="button" className={cn(s.arrow, s.prev)} onClick={() => scrollBy(-1)} disabled={!edges.left} aria-label={`Scroll ${label} left`} tabIndex={-1}>
          ‹
        </button>
        <div
          ref={ref}
          className={cn(s.scroller, edges.left && s.fadeLeft, edges.right && s.fadeRight)}
          onScroll={update}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          onClickCapture={onClickCapture}
        >
          {children}
        </div>
        <button type="button" className={cn(s.arrow, s.next)} onClick={() => scrollBy(1)} disabled={!edges.right} aria-label={`Scroll ${label} right`} tabIndex={-1}>
          ›
        </button>
      </div>
    </div>
  );
}

import { useEffect, useRef } from 'react';

export type CursorVariant = 'default' | 'hover';

export const useCursor = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const micRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    const mic = micRef.current;
    if (!dot || !ring || !mic) return;

    let mx = -100, my = -100;
    let rx = -100, ry = -100;
    let rafId: number;

    const onMouseMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
    };

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const loop = () => {
      rx = lerp(rx, mx, 0.12);
      ry = lerp(ry, my, 0.12);

      dot.style.left = `${mx}px`;
      dot.style.top = `${my}px`;
      ring.style.left = `${rx}px`;
      ring.style.top = `${ry}px`;
      mic.style.left = `${mx}px`;
      mic.style.top = `${my}px`;

      rafId = requestAnimationFrame(loop);
    };

    const onMouseEnterHoverable = () => {
      ring.style.width = '60px';
      ring.style.height = '60px';
      ring.style.borderColor = 'rgba(255,255,255,0.95)';
      mic.style.opacity = '1';
      dot.style.transform = 'translate(-50%, -50%) scale(0)';
    };

    const onMouseLeaveHoverable = () => {
      ring.style.width = '36px';
      ring.style.height = '36px';
      ring.style.borderColor = 'rgba(255,255,255,0.7)';
      mic.style.opacity = '0';
      dot.style.transform = 'translate(-50%, -50%) scale(1)';
    };

    const attachHoverables = () => {
      document.querySelectorAll<HTMLElement>('a, button, [data-cursor="hover"]').forEach(el => {
        el.addEventListener('mouseenter', onMouseEnterHoverable);
        el.addEventListener('mouseleave', onMouseLeaveHoverable);
      });
    };

    window.addEventListener('mousemove', onMouseMove);
    attachHoverables();
    loop();

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(rafId);
      document.querySelectorAll<HTMLElement>('a, button, [data-cursor="hover"]').forEach(el => {
        el.removeEventListener('mouseenter', onMouseEnterHoverable);
        el.removeEventListener('mouseleave', onMouseLeaveHoverable);
      });
    };
  }, []);

  return { dotRef, ringRef, micRef };
};
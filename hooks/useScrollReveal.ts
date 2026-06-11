import { useEffect, useRef } from 'react';

interface Options {
  threshold?: number;
  once?: boolean;
}

export function useScrollReveal<T extends HTMLElement>(
  options: Options = {},
  callback = (_: boolean) => { }
): React.RefObject<T | null> {
  const { threshold = 0.12, once = true } = options;
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          callback(true);
          el.classList.add('visible');
          if (once) observer.unobserve(el);
        } else if (!once) {
          callback(false);
          el.classList.remove('visible');
        }
      },
      { threshold },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, once]);

  return ref;
}

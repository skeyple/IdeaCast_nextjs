import { useState, useEffect } from 'react';

export const useNavScroll = (threshold = 80) => {
  const [scrolled, setScrolled] = useState(false);
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    const handle = () => {
      const y = window.scrollY;
      setScrolled(y > threshold);
      setOpacity(Math.min(1, y / threshold));
    };

    window.addEventListener('scroll', handle, { passive: true });
    handle();
    return () => window.removeEventListener('scroll', handle);
  }, [threshold]);

  return { scrolled, opacity };
};
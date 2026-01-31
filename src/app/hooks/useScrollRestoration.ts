import { useState, useEffect, useLayoutEffect, useRef } from 'react';

interface UseScrollRestorationParams {
  sortingReady: boolean;
}

/**
 * Custom hook for managing scroll position restoration
 * Saves scroll position to sessionStorage and restores on mount
 */
export function useScrollRestoration({ sortingReady }: UseScrollRestorationParams) {
  const [scrollY, setScrollY] = useState(0);
  const isRestoringScroll = useRef(false);

  // Track if we need to restore scroll (has saved position) and if restoration is complete
  const [isScrollRestored, setIsScrollRestored] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedScrollY = sessionStorage.getItem('ago-list-scroll-y');
      // If there's a saved scroll position > 0, we need to wait for restoration
      return !savedScrollY || savedScrollY === '0';
    }
    return true;
  });

  // Track scroll position for persistence
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrollY(currentScrollY);

      // Don't save if we're at 0 (might be initial load before restoration)
      // or if we're in the middle of restoring
      if (!isRestoringScroll.current && currentScrollY > 0) {
        sessionStorage.setItem('ago-list-scroll-y', currentScrollY.toString());
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Restore scroll position immediately using layoutEffect (before paint)
  useLayoutEffect(() => {
    if (sortingReady && typeof window !== 'undefined') {
      const savedScrollY = sessionStorage.getItem('ago-list-scroll-y');
      if (savedScrollY && savedScrollY !== '0') {
        isRestoringScroll.current = true;
        window.scrollTo(0, parseInt(savedScrollY, 10));
        // Use requestAnimationFrame to ensure scroll happens before we show content
        requestAnimationFrame(() => {
          isRestoringScroll.current = false;
          setIsScrollRestored(true);
        });
      } else {
        // No scroll to restore, mark as ready immediately
        setIsScrollRestored(true);
      }
    }
  }, [sortingReady]);

  return { isScrollRestored, scrollY };
}

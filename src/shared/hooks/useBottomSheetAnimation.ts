import { useEffect, useState } from 'react';

/**
 * Hook for bottom-sheet enter/exit: slide from bottom (translate-y-full → translate-y-0).
 * Same timing as NewItemSheet: 10ms delay before animating in, 400ms before unmount on close.
 */
export function useBottomSheetAnimation(isOpen: boolean) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    if (isOpen) {
      setShouldRender(true);
      timer = setTimeout(() => setIsAnimating(true), 10);
    } else {
      setIsAnimating(false);
      timer = setTimeout(() => setShouldRender(false), 400);
    }

    return () => {
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [isOpen]);

  return { isAnimating, shouldRender };
}

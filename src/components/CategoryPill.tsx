'use client';

import { getCategoryColors } from '@/shared/utils/colorUtils';
import { useEffect, useState } from 'react';

interface CategoryPillProps {
  categoryName: string;
  customColor?: string;
  className?: string;
}

/**
 * Shared CategoryPill component - now displays as uppercase bold colored text only (no background).
 * Uses custom color if provided, otherwise falls back to semantic colors.
 * - Font: 9.75px, weight 600, letter-spacing 0.225px, uppercase
 * - Display: inline-block, white-space: nowrap
 */
export function CategoryPill({ categoryName, customColor, className = '' }: CategoryPillProps) {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const checkDarkMode = () => {
      setIsDarkMode(document.documentElement.classList.contains('dark'));
    };
    checkDarkMode();
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  const colors = getCategoryColors(categoryName, customColor, isDarkMode);

  return (
    <span
      className={`inline-block whitespace-nowrap ${className}`}
      style={{
        fontSize: '9.75px',
        fontWeight: 600,
        letterSpacing: '0.225px',
        textTransform: 'uppercase',
        color: colors.color,
      }}
    >
      {categoryName}
    </span>
  );
}


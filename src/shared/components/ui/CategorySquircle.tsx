'use client';

import { Icon } from '@iconify/react';
import { Category } from '@/lib/types';
import { getSquircleBackground, getSquircleIconColor } from '@/shared/utils/colorUtils';

export type CategorySquircleSize = 'sm' | 'md' | 'lg' | 'list' | 'header';

interface CategorySquircleProps {
  /** The icon identifier (e.g., 'ph:house-fill') */
  icon: string;
  /** The category object (optional) */
  category?: Category;
  /** Size variant */
  size?: CategorySquircleSize;
  /** Dark mode state */
  isDarkMode: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Accessible label for screen readers */
  ariaLabel?: string;
}

/**
 * CategorySquircle - Reusable squircle icon component
 *
 * Displays a category icon within a rounded square (squircle) background
 * with appropriate colors based on the category.
 *
 * Size variants:
 * - sm: 40px × 40px with text-xl icon
 * - md: 48px × 48px with text-2xl icon (default)
 * - lg: 64px × 64px with text-4xl icon
 * - list: 32px × 32px bare (no background), icon 32px
 * - header: 40px × 40px bare (no background), icon 40px
 *
 * Usage:
 * ```tsx
 * <CategorySquircle
 *   icon="ph:house-fill"
 *   category={category}
 *   size="md"
 *   isDarkMode={isDarkMode}
 * />
 * ```
 */
export function CategorySquircle({
  icon,
  category,
  size = 'md',
  isDarkMode,
  className = '',
  ariaLabel,
}: CategorySquircleProps) {
  // Size mappings
  const sizeClasses: Record<CategorySquircleSize, string> = {
    sm: 'w-10 h-10',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    list: 'w-8 h-8',
    header: 'w-10 h-10',
  };

  const iconSizeClasses: Record<CategorySquircleSize, string> = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-4xl',
    list: 'text-[2rem]',
    header: 'text-[2.5rem]',
  };

  const isBare = size === 'list' || size === 'header';

  // Get background and icon colors
  const backgroundStyle = category
    ? getSquircleBackground(category.name, category.color, isDarkMode)
    : { backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' };

  const iconColorStyle = category
    ? getSquircleIconColor(category.name, category.color, isDarkMode)
    : { color: isDarkMode ? '#9CA3AF' : '#4B5563' };

  return (
    <div
      className={`${sizeClasses[size]} flex items-center justify-center ${isBare ? '' : 'rounded-lg'} ${className}`}
      style={isBare ? undefined : backgroundStyle}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
    >
      <Icon
        icon={icon}
        className={iconSizeClasses[size]}
        style={iconColorStyle}
        aria-hidden="true"
      />
    </div>
  );
}

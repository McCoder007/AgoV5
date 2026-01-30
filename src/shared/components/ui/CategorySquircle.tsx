'use client';

import { Icon } from '@iconify/react';
import { Category } from '@/lib/types';
import { getSquircleBackground, getSquircleIconColor } from '@/shared/utils/colorUtils';

export type CategorySquircleSize = 'sm' | 'md' | 'lg';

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
  const sizeClasses = {
    sm: 'w-10 h-10',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  };

  const iconSizeClasses = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-4xl',
  };

  // Get background and icon colors
  const backgroundStyle = category
    ? getSquircleBackground(category.name, category.color, isDarkMode)
    : { backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' };

  const iconColorStyle = category
    ? getSquircleIconColor(category.name, category.color, isDarkMode)
    : { color: isDarkMode ? '#9CA3AF' : '#4B5563' };

  return (
    <div
      className={`${sizeClasses[size]} rounded-lg flex items-center justify-center ${className}`}
      style={backgroundStyle}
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

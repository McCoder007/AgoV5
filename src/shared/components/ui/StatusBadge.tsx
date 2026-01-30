'use client';

import { ItemColor } from '@/shared/utils/dateUtils';

export type StatusBadgeSize = 'sm' | 'md';

interface StatusBadgeProps {
  /** Status text to display */
  text: string;
  /** Color variant based on item status */
  color: ItemColor;
  /** Size variant */
  size?: StatusBadgeSize;
  /** Additional CSS classes */
  className?: string;
}

/**
 * StatusBadge - Reusable status pill component
 *
 * Displays status information with appropriate colors and styling.
 * Uses the global status color classes (status-red, status-yellow, status-green, status-neutral).
 *
 * Size variants:
 * - sm: 11px font, compact padding
 * - md: 13px font, regular padding (default)
 *
 * Usage:
 * ```tsx
 * <StatusBadge
 *   text="Overdue"
 *   color="red"
 *   size="md"
 * />
 * ```
 */
export function StatusBadge({
  text,
  color,
  size = 'md',
  className = '',
}: StatusBadgeProps) {
  // Map color to CSS class
  const colorClass = {
    red: 'status-red',
    yellow: 'status-yellow',
    green: 'status-green',
    neutral: 'status-neutral',
  }[color];

  // Size-specific classes
  const sizeClasses = size === 'sm'
    ? 'text-[11px] font-medium px-2 py-0.5 rounded-md'
    : 'text-[13px] font-semibold px-2 py-0.5 rounded-[6px]';

  return (
    <span
      className={`inline-block whitespace-nowrap flex-shrink-0 ${sizeClasses} ${colorClass} ${className}`}
    >
      {text}
    </span>
  );
}

'use client';

import { Icon } from '@iconify/react';
import { isBundledIcon } from '@/lib/iconConfig';
import clsx from 'clsx';

interface IconRendererProps {
  icon: string;
  className?: string;
  size?: string | number;
  style?: React.CSSProperties;
  ariaLabel?: string;
  ariaHidden?: boolean;
}

/**
 * Unified icon renderer component
 * Handles both bundled (instant) and dynamic (cached/fetched) icons
 * The @iconify/react Icon component handles loading internally
 * For dynamic icons, Iconify will fetch and cache automatically
 */
export function IconRenderer({
  icon,
  className,
  size,
  style,
  ariaLabel,
  ariaHidden = true,
}: IconRendererProps) {
  // Check if icon is bundled (instant load) or dynamic
  const isBundled = isBundledIcon(icon);

  // For dynamic icons, show slightly reduced opacity initially
  // Iconify will handle the actual loading and fade-in
  const displayIcon = icon || 'ph:question-fill';

  return (
    <Icon
      icon={displayIcon}
      className={clsx(
        className,
        !isBundled && 'opacity-90 transition-opacity duration-200',
        'icon-renderer'
      )}
      style={{
        fontSize: size,
        width: size,
        height: size,
        ...style,
      }}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
    />
  );
}

'use client';

import { ChevronLeft } from 'lucide-react';
import clsx from 'clsx';

interface BackButtonProps {
  onClick: () => void;
  ariaLabel?: string;
  className?: string;
}

export function BackButton({ onClick, ariaLabel = 'Back', className }: BackButtonProps) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        'flex items-center justify-center rounded-full transition-colors transition-transform touch-manipulation',
        'min-w-[44px] min-h-[44px] w-10 h-10',
        'bg-[#e5e5ea] dark:bg-[#2c2c2e]',
        'border border-gray-300/20 dark:border-gray-600/20',
        'hover:opacity-80 active:opacity-70 active:scale-95',
        className
      )}
      aria-label={ariaLabel}
    >
      <ChevronLeft size={20} className="text-gray-700 dark:text-white" />
    </button>
  );
}

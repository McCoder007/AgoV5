'use client';

import clsx from 'clsx';

interface CloseButtonProps {
    onClick: () => void;
    className?: string;
    size?: 'sm' | 'md';
}

/**
 * Unified close button component following iOS HIG
 * - 30x30px visual with 44x44px touch target
 * - Consistent styling across all modals/sheets
 */
export function CloseButton({ onClick, className, size = 'md' }: CloseButtonProps) {
    const sizeClasses = size === 'sm'
        ? 'w-[30px] h-[30px]'
        : 'w-[32px] h-[32px]';

    const iconSize = size === 'sm' ? 14 : 16;

    return (
        <button
            type="button"
            onClick={onClick}
            className={clsx(
                'flex items-center justify-center rounded-full transition-opacity',
                'min-w-[44px] min-h-[44px]', // 44px touch target for accessibility
                'bg-[rgba(0,0,0,0.06)] dark:bg-[rgba(255,255,255,0.1)]',
                'hover:opacity-80 active:opacity-60',
                sizeClasses,
                className
            )}
            aria-label="Close"
        >
            <svg
                width={iconSize}
                height={iconSize}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-[rgba(0,0,0,0.5)] dark:text-[rgba(255,255,255,0.6)]"
            >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
        </button>
    );
}

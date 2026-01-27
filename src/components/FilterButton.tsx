'use client';

import { Filter } from 'lucide-react';
import { useState, useEffect } from 'react';
import clsx from 'clsx';

interface FilterButtonProps {
  isActive: boolean;
  activeCount: number;
  onClick: () => void;
  onBadgeClick: () => void;
}

export function FilterButton({ isActive, activeCount, onClick, onBadgeClick }: FilterButtonProps) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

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

  const handleBadgeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onBadgeClick();
  };

  const hasActiveFilters = activeCount > 0;

  return (
    <button
      onClick={onClick}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      className={clsx(
        'relative flex-shrink-0 w-10 h-10 rounded-[10px] flex items-center justify-center transition-all duration-200',
        isActive
          ? 'bg-[#007AFF] dark:bg-[#0A84FF]'
          : 'bg-[#f2f2f7] dark:bg-[#2c2c2e]',
        isPressed && 'scale-[0.96]'
      )}
      aria-label="Filter tasks by category"
      aria-pressed={isActive}
      aria-describedby={hasActiveFilters ? `${activeCount} filters active` : undefined}
    >
      <Filter
        size={18}
        strokeWidth={1.5}
        className={clsx(
          'transition-colors',
          isActive ? 'text-white' : 'text-black dark:text-white'
        )}
      />
      {hasActiveFilters && (
        <div
          onClick={handleBadgeClick}
          className="absolute top-0.5 right-0.5 w-4 h-4 rounded-lg bg-[#FF3B30] flex items-center justify-center text-white text-[11px] font-semibold leading-none transition-transform active:scale-95 cursor-pointer"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleBadgeClick(e as any);
            }
          }}
          aria-label={`Clear ${activeCount} active filters`}
        >
          {activeCount}
        </div>
      )}
    </button>
  );
}

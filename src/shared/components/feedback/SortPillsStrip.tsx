'use client';

import { useState, useEffect } from 'react';
import clsx from 'clsx';
import { SortMethod } from '@/features/navigation/components/ConsolidatedMenuSheet';

interface SortPillsStripProps {
  isOpen: boolean;
  currentSort: SortMethod;
  onSortChange: (sort: SortMethod) => void;
}

const SORT_OPTIONS: { value: SortMethod; label: string }[] = [
  { value: 'recently-done', label: 'Recent First' },
  { value: 'oldest-first', label: 'Oldest First' },
  { value: 'alphabetical', label: 'A-Z' },
  { value: 'never-done', label: 'Never Done' },
];

export function SortPillsStrip({
  isOpen,
  currentSort,
  onSortChange,
}: SortPillsStripProps) {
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

  return (
    <div
      className={clsx(
        'overflow-hidden transition-all duration-300 ease-in-out',
        isOpen ? 'max-h-[60px] opacity-100' : 'max-h-0 opacity-0'
      )}
    >
      <div className="px-4 pb-3">
        <div className="flex gap-2 overflow-x-auto overflow-y-hidden -webkit-overflow-scrolling-touch scrollbar-hide">
          {SORT_OPTIONS.map(option => {
            const isSelected = currentSort === option.value;
            return (
              <button
                key={option.value}
                onClick={() => onSortChange(option.value)}
                className={clsx(
                  'flex-shrink-0 px-4 py-2 rounded-[20px] text-sm font-medium whitespace-nowrap transition-all duration-200 active:scale-[0.96]',
                  isSelected
                    ? 'bg-[#007AFF] dark:bg-[#0A84FF] text-white border border-[#007AFF] dark:border-[#0A84FF]'
                    : 'bg-[#f2f2f7] dark:bg-[#2c2c2e] text-black dark:text-white border border-transparent'
                )}
                aria-pressed={isSelected}
                aria-label={`Sort by ${option.label}`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import clsx from 'clsx';
import { Category } from '@/lib/types';

interface FilterPillsStripProps {
  isOpen: boolean;
  categories: Category[];
  activeCategories: string[]; // category IDs
  categoryFrequency: Record<string, number>; // categoryId -> count
  onToggleCategory: (categoryId: string) => void;
}

export function FilterPillsStrip({
  isOpen,
  categories,
  activeCategories,
  categoryFrequency,
  onToggleCategory,
}: FilterPillsStripProps) {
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

  // Sort categories: first by frequency (descending), then by name for ties
  // Categories with tasks come first, then categories without tasks (sorted by name)
  const sortedCategories = [...categories].sort((a, b) => {
    const freqA = categoryFrequency[a.id] || 0;
    const freqB = categoryFrequency[b.id] || 0;
    
    // Categories with tasks come before categories without tasks
    if (freqA > 0 && freqB === 0) return -1;
    if (freqA === 0 && freqB > 0) return 1;
    
    // Both have tasks or both don't have tasks
    if (freqA > 0 && freqB > 0) {
      // Both have tasks: sort by frequency (descending), then by name
      if (freqB !== freqA) {
        return freqB - freqA; // Descending order
      }
    }
    
    // Same frequency or both have no tasks: sort alphabetically
    return a.name.localeCompare(b.name);
  });

  if (sortedCategories.length === 0) {
    return null;
  }

  return (
    <div
      className={clsx(
        'overflow-hidden transition-all duration-300 ease-in-out',
        isOpen ? 'max-h-[60px] opacity-100' : 'max-h-0 opacity-0'
      )}
    >
      <div className="pl-4 pr-0 pb-3">
        <div className="flex gap-2 overflow-x-auto overflow-y-hidden -webkit-overflow-scrolling-touch scrollbar-hide pr-2">
          {sortedCategories.map(category => {
            const isSelected = activeCategories.includes(category.id);
            return (
              <button
                key={category.id}
                onClick={() => onToggleCategory(category.id)}
                className={clsx(
                  'flex-shrink-0 px-4 py-2 rounded-[20px] text-sm font-medium whitespace-nowrap transition-all duration-200 active:scale-[0.96]',
                  isSelected
                    ? 'bg-[#007AFF] dark:bg-[#0A84FF] text-white border border-[#007AFF] dark:border-[#0A84FF]'
                    : 'bg-[#f2f2f7] dark:bg-[#2c2c2e] text-black dark:text-white border border-transparent'
                )}
                aria-pressed={isSelected}
                aria-label={`Filter by ${category.name}`}
              >
                {category.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

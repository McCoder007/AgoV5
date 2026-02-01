'use client';

import { CategorySquircle } from '@/shared/components/ui';
import { Category } from '@/lib/types';
import clsx from 'clsx';

interface ItemNameInputProps {
  title: string;
  onTitleChange: (value: string) => void;
  categoryId: string;
  selectedIcon: string;
  selectedCategory?: Category;
  smartCategory: {
    selectedCategory: Category | null;
    selectedIcon: string;
    shouldAnimate: boolean;
    selectCategory: (category: Category) => void;
    selectIcon: (icon: string) => void;
    hasManualSelection: boolean;
    reset: () => void;
    learnCategory: (itemName: string, categoryId: string) => void;
  };
  categories: Category[];
  isDarkMode: boolean;
  onIconClick: () => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

export function ItemNameInput({
  title,
  onTitleChange,
  categoryId,
  selectedIcon,
  selectedCategory,
  smartCategory,
  categories,
  isDarkMode,
  onIconClick,
  inputRef,
}: ItemNameInputProps) {
  const canEditIcon = !!categoryId || !!smartCategory.selectedCategory;
  const selectedCat = categories.find(c => c.id === categoryId) || smartCategory.selectedCategory;

  return (
    <div className="mb-5">
      <div className="flex items-center gap-2 p-3.5 rounded-xl bg-white dark:bg-[rgba(55,65,81,0.4)] border border-[#e5e5e5] dark:border-transparent">
        {/* Icon Display - 3 states: placeholder (no category), selected (category set), editing (picker open) */}
        {canEditIcon && selectedCat ? (
          // State 2 & 3: Category selected - interactive icon with pencil overlay
          <button
            type="button"
            onClick={onIconClick}
            className="flex-shrink-0 relative min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label={`${selectedCat.name} icon. Tap to customize`}
          >
            <div className="transition-all hover:scale-105">
              <CategorySquircle
                icon={selectedIcon}
                category={selectedCat}
                size="list"
                isDarkMode={isDarkMode}
                ariaLabel={`${selectedCat.name} category`}
              />
            </div>
            {/* Pencil overlay - bottom-right */}
            <div
              className={clsx(
                "absolute -bottom-0.5 -right-0.5 w-[18px] h-[18px] rounded-full flex items-center justify-center",
                "bg-white dark:bg-[#1F2937]",
                "border border-white dark:border-[#374151]",
                "shadow-sm"
              )}
              aria-hidden="true"
            >
              <svg
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-gray-500 dark:text-gray-400"
              >
                <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                <path d="m15 5 4 4" />
              </svg>
            </div>
          </button>
        ) : (
          // State 1: No category - placeholder icon, not interactive
          <div
            className="flex-shrink-0"
            aria-label="Icon will be assigned after selecting category"
            role="img"
          >
            <CategorySquircle
              icon="lucide:list"
              size="list"
              isDarkMode={isDarkMode}
              ariaLabel="Uncategorized"
            />
          </div>
        )}
        {/* Text Input */}
        <input
          ref={inputRef}
          type="text"
          id="title"
          value={title}
          onChange={e => onTitleChange(e.target.value)}
          placeholder="e.g. Water Plants, Oil Change, Dentist"
          className="flex-1 text-base outline-none bg-transparent text-[#1a1a1a] dark:text-white placeholder:text-[#999999] dark:placeholder:text-[rgba(255,255,255,0.5)]"
          autoFocus
        />
      </div>
    </div>
  );
}

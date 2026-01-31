'use client';

import { ChevronRight } from 'lucide-react';
import { IconRenderer } from '@/features/categories/components/IconRenderer';
import { getSquircleIconColor } from '@/shared/utils/colorUtils';
import { Category } from '@/lib/types';
import clsx from 'clsx';

interface CategorySelectorProps {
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
  isDarkMode: boolean;
  onClick: () => void;
}

export function CategorySelector({
  selectedCategory,
  smartCategory,
  isDarkMode,
  onClick,
}: CategorySelectorProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "w-full flex items-center justify-between px-4 py-3.5 transition-colors duration-200 border-b border-[#e5e5e5] dark:border-[rgba(255,255,255,0.1)]",
        "bg-white dark:bg-[rgba(55,65,81,0.4)]",
        smartCategory.shouldAnimate && "animate-glow"
      )}
    >
      <span className="text-[15px] text-[#1a1a1a] dark:text-white">Category</span>
      <div className="flex items-center gap-2">
        <IconRenderer
          icon={smartCategory.selectedCategory ? smartCategory.selectedIcon : 'lucide:list'}
          className="w-5 h-5"
          style={(() => {
            if (smartCategory.selectedCategory) {
              const cat = smartCategory.selectedCategory;
              return getSquircleIconColor(cat.name, cat.color, isDarkMode);
            }
            return { color: '#9CA3AF' };
          })()}
        />
        <span
          className={clsx(
            "text-[15px]",
            smartCategory.selectedCategory ? "text-[#1a1a1a] dark:text-white" : "text-[#999999] dark:text-[rgba(255,255,255,0.5)]"
          )}
        >
          {smartCategory.selectedCategory?.name || 'Select category'}
        </span>
        <ChevronRight size={18} className="text-[#c7c7cc] dark:text-[rgba(255,255,255,0.4)]" />
      </div>
    </button>
  );
}

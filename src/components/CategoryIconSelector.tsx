'use client';

import { Icon } from '@iconify/react';
import { Category } from '@/lib/types';
import { CATEGORY_STYLES } from '@/lib/categoryConstants';
import { IconRenderer } from './IconRenderer';
import clsx from 'clsx';

interface CategoryIconSelectorProps {
  selectedCategory: Category | null;
  selectedIcon: string;
  shouldAnimate: boolean;
  onIconClick: () => void;
  onCategoryClick: () => void;
}

/**
 * Split button component for category and icon selection
 * Left: Icon button (opens icon picker)
 * Right: Category button (opens category picker)
 */
export function CategoryIconSelector({
  selectedCategory,
  selectedIcon,
  shouldAnimate,
  onIconClick,
  onCategoryClick,
}: CategoryIconSelectorProps) {
  // Get category styles based on category ID or name
  const getCategoryStyles = () => {
    if (!selectedCategory) {
      return {
        iconBg: 'bg-gray-300 dark:bg-gray-500/20',
        iconColor: 'text-gray-600 dark:text-gray-500',
        textColor: 'text-gray-600 dark:text-gray-500',
      };
    }

    const categoryId = selectedCategory.id.toLowerCase();
    const categoryName = selectedCategory.name.toLowerCase();
    
    // Try to find by ID first, then by name
    const styles = CATEGORY_STYLES[categoryId] || CATEGORY_STYLES[categoryName];
    
    if (styles) {
      return {
        iconBg: clsx(styles.light.bg, styles.dark.bg),
        iconColor: clsx(styles.light.icon, styles.dark.icon),
        textColor: clsx(styles.light.text, styles.dark.text),
      };
    }

    // Fallback to default
    return {
      iconBg: 'bg-gray-300 dark:bg-gray-500/20',
      iconColor: 'text-gray-600 dark:text-gray-500',
      textColor: 'text-gray-600 dark:text-gray-500',
    };
  };

  const styles = getCategoryStyles();
  const displayIcon = selectedCategory ? selectedIcon : 'ph:list-bullets-fill';
  const categoryName = selectedCategory?.name || 'Select category';

  return (
    <div
      className={clsx(
        'flex flex-row gap-3 items-center bg-gray-200 dark:bg-[#2C2C2E] rounded-xl p-2',
        shouldAnimate && 'animate-glow'
      )}
    >
      {/* Left Section: Icon Button */}
      <button
        type="button"
        aria-label={selectedCategory ? `Change icon, currently ${displayIcon}` : 'Change icon'}
        onClick={onIconClick}
        className={clsx(
          'aspect-square h-[48px] rounded-[10px] flex items-center justify-center transition-colors',
          styles.iconBg
        )}
      >
        <IconRenderer icon={displayIcon} className={clsx('text-2xl', styles.iconColor)} />
      </button>

      {/* Right Section: Category Button */}
      <button
        type="button"
        aria-label={selectedCategory ? `Change category, currently ${categoryName}` : 'Select category'}
        onClick={onCategoryClick}
        className="flex-1 h-[48px] rounded-[10px] px-4 flex items-center justify-between hover:bg-gray-300/50 dark:hover:bg-white/5 transition-colors"
      >
        <span className={clsx('text-base font-medium', selectedCategory ? styles.textColor : 'text-gray-600 dark:text-gray-500')}>
          {categoryName}
        </span>
        <Icon icon="ph:caret-right" className="text-gray-500 dark:text-gray-500 text-xl" />
      </button>
    </div>
  );
}

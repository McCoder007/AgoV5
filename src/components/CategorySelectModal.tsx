'use client';

import { useEffect } from 'react';
import { Icon } from '@iconify/react';
import { Category } from '@/lib/types';
import { CATEGORY_STYLES } from '@/lib/categoryConstants';
import clsx from 'clsx';

interface CategorySelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  selectedCategoryId: string | null;
  onSelect: (category: Category) => void;
}

/**
 * Get category icon color class based on category ID or name
 */
function getCategoryIconColor(category: Category): string {
  const categoryId = category.id.toLowerCase();
  const categoryName = category.name.toLowerCase();
  
  const styles = CATEGORY_STYLES[categoryId] || CATEGORY_STYLES[categoryName];
  
  if (styles) {
    return clsx(styles.light.icon, styles.dark.icon);
  }
  
  return 'text-gray-600 dark:text-gray-500';
}

/**
 * Modal for selecting a category
 */
export function CategorySelectModal({
  isOpen,
  onClose,
  categories,
  selectedCategoryId,
  onSelect,
}: CategorySelectModalProps) {
  // Handle ESC key
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  const handleSelect = (category: Category) => {
    onSelect(category);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 dark:bg-black/60 backdrop-blur-sm z-[200] transition-opacity"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div
        className="fixed inset-0 z-[201] flex items-end justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full max-w-lg bg-white dark:bg-[#1C1C1E] rounded-t-2xl overflow-hidden">
          {/* Header */}
          <div className="h-14 px-4 flex items-center justify-between bg-gray-50 dark:bg-[#2C2C2E] border-b border-gray-200 dark:border-gray-800">
            <h2 id="modal-title" className="text-lg font-semibold text-gray-900 dark:text-white">
              Select Category
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white text-2xl leading-none"
              aria-label="Close category picker"
            >
              ×
            </button>
          </div>

          {/* Category List */}
          <div className="max-h-[60vh] overflow-y-auto">
            {categories.length === 0 ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                No categories available
              </div>
            ) : (
              categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleSelect(category)}
                  className={clsx(
                    'w-full h-14 px-4 flex items-center justify-between border-b border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors',
                    selectedCategoryId === category.id && 'bg-blue-50 dark:bg-blue-500/10'
                  )}
                  aria-label={`Select ${category.name} category`}
                  aria-pressed={selectedCategoryId === category.id}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      icon={category.icon || 'ph:list-bullets-fill'}
                      className={clsx('text-2xl', getCategoryIconColor(category))}
                      aria-hidden="true"
                    />
                    <span className="text-gray-900 dark:text-white font-medium">
                      {category.name}
                    </span>
                  </div>
                  <Icon
                    icon="ph:caret-right"
                    className="text-gray-500 dark:text-gray-500"
                    aria-hidden="true"
                  />
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}

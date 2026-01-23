'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { Icon } from '@iconify/react';
import { ICON_LIST, IconMetadata } from '@/lib/categoryConstants';
import clsx from 'clsx';

interface IconPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedIcon: string;
  onSelect: (icon: string) => void;
}

/**
 * Modal for selecting icons from a searchable grid
 */
export function IconPickerModal({
  isOpen,
  onClose,
  selectedIcon,
  onSelect,
}: IconPickerModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Reset search when opening
  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      // Focus search input after animation
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Filter icons by search query
  const filteredIcons = useMemo(() => {
    if (!searchQuery.trim()) {
      return ICON_LIST;
    }

    const query = searchQuery.toLowerCase();
    return ICON_LIST.filter(icon => 
      icon.tags.some(tag => tag.toLowerCase().includes(query)) ||
      icon.category.toLowerCase().includes(query) ||
      icon.name.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  // Group icons by category
  const groupedIcons = useMemo(() => {
    const groups: Record<string, IconMetadata[]> = {};
    
    filteredIcons.forEach(icon => {
      if (!groups[icon.category]) {
        groups[icon.category] = [];
      }
      groups[icon.category].push(icon);
    });

    // Sort categories alphabetically
    const sortedCategories = Object.keys(groups).sort();
    return sortedCategories.map(category => ({
      category,
      icons: groups[category],
    }));
  }, [filteredIcons]);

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

  const handleIconSelect = (icon: string) => {
    onSelect(icon);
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
        <div className="w-full max-w-2xl h-[70vh] max-h-[600px] bg-white dark:bg-[#1C1C1E] rounded-t-2xl overflow-hidden flex flex-col">
          {/* Header */}
          <div className="h-14 px-4 flex items-center justify-between bg-gray-50 dark:bg-[#2C2C2E] border-b border-gray-200 dark:border-gray-800 flex-shrink-0">
            <h2 id="modal-title" className="text-lg font-semibold text-gray-900 dark:text-white">
              Change Icon
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white text-2xl leading-none"
              aria-label="Close icon picker"
            >
              ×
            </button>
          </div>

          {/* Search Bar */}
          <div className="px-4 py-3 flex-shrink-0">
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search icons..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-3 bg-gray-100 dark:bg-[#2C2C2E] rounded-lg text-gray-900 dark:text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Icon Grid (Scrollable) */}
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            {groupedIcons.length === 0 ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                No icons found
              </div>
            ) : (
              groupedIcons.map(({ category, icons }) => (
                <div key={category} className="mb-6">
                  {/* Category Header */}
                  <h3 className="sticky top-0 bg-white dark:bg-[#1C1C1E] py-2 text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-500 z-10">
                    {category}
                  </h3>

                  {/* Icon Grid */}
                  <div className="grid grid-cols-6 md:grid-cols-8 gap-2">
                    {icons.map((iconData) => (
                      <button
                        key={iconData.name}
                        type="button"
                        onClick={() => handleIconSelect(iconData.name)}
                        className={clsx(
                          'aspect-square rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition-colors flex items-center justify-center',
                          selectedIcon === iconData.name && 'bg-blue-100 dark:bg-blue-500/20 ring-2 ring-blue-500'
                        )}
                        aria-label={`Select ${iconData.name} icon`}
                      >
                        <Icon
                          icon={iconData.name}
                          className={clsx(
                            'text-3xl',
                            selectedIcon === iconData.name
                              ? 'text-blue-600 dark:text-blue-400'
                              : 'text-gray-700 dark:text-gray-300'
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}

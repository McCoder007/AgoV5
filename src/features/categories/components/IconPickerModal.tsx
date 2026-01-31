'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { Icon } from '@iconify/react';
import { ICON_LIST, IconMetadata } from '@/lib/categoryConstants';
import { searchIconifyAPI, getRecentlyUsedIcons, saveCustomIcon } from '@/lib/iconifyService';
import { isBundledIcon } from '@/lib/iconConfig';
import { IconRenderer } from './IconRenderer';
import type { IconSearchResult } from '@/lib/types';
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
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [searchResults, setSearchResults] = useState<IconSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [recentlyUsed, setRecentlyUsed] = useState<string[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Load recently used icons on mount
  useEffect(() => {
    if (isOpen) {
      const recent = getRecentlyUsedIcons();
      setRecentlyUsed(recent);
    }
  }, [isOpen]);

  // Debounce search query (300ms)
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [searchQuery]);

  // Search Iconify API when debounced query changes
  useEffect(() => {
    if (!isOpen) return;

    const performSearch = async () => {
      const query = debouncedQuery.trim();
      
      if (query.length < 2) {
        setSearchResults([]);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      try {
        const results = await searchIconifyAPI(query, 50);
        setSearchResults(results);
      } catch (error) {
        console.error('Search error:', error);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    };

    performSearch();
  }, [debouncedQuery, isOpen]);

  // Reset search when opening
  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      setDebouncedQuery('');
      setSearchResults([]);
      setIsSearching(false);
      // Focus search input after animation
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Filter local icons by search query (only if no API search is active)
  const filteredIcons = useMemo(() => {
    // If we have a search query, only show local icons if it's a short query
    // Otherwise, show all local icons when no search query
    if (!searchQuery.trim() || debouncedQuery.trim().length < 2) {
      return ICON_LIST;
    }

    // If API search is active, don't filter local icons (show all)
    if (debouncedQuery.trim().length >= 2) {
      return ICON_LIST;
    }

    const query = searchQuery.toLowerCase();
    return ICON_LIST.filter(icon => 
      icon.tags.some(tag => tag.toLowerCase().includes(query)) ||
      icon.category.toLowerCase().includes(query) ||
      icon.name.toLowerCase().includes(query)
    );
  }, [searchQuery, debouncedQuery]);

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
    // Save to recently used if it's not a bundled icon
    if (!isBundledIcon(icon)) {
      saveCustomIcon(icon);
    }
    onSelect(icon);
    onClose();
  };

  // Filter and group search results - only show solid icons
  const filteredSearchResults = useMemo(() => {
    // Filter to only show solid/filled icons
    // Common patterns: -fill, -solid, filled, solid
    return searchResults.filter(result => {
      const iconName = result.name.toLowerCase();
      return iconName.includes('-fill') || 
             iconName.includes('-solid') || 
             iconName.includes('filled') || 
             iconName.includes('solid') ||
             iconName.endsWith('-f'); // Some icon sets use -f for filled
    });
  }, [searchResults]);

  // Group search results by icon set (but we won't show the headers)
  const groupedSearchResults = useMemo(() => {
    const groups: Record<string, IconSearchResult[]> = {};
    
    filteredSearchResults.forEach(result => {
      if (!groups[result.iconSet]) {
        groups[result.iconSet] = [];
      }
      groups[result.iconSet].push(result);
    });

    return Object.entries(groups).map(([iconSet, icons]) => ({
      iconSet,
      icons,
    }));
  }, [filteredSearchResults]);

  const hasSearchQuery = debouncedQuery.trim().length >= 2;
  const showLocalIcons = !hasSearchQuery;

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 dark:bg-black/60 backdrop-blur-sm z-[2000] transition-opacity"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div
        className="fixed inset-0 z-[2001] flex items-end justify-center"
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
            {/* Recently Used Section */}
            {recentlyUsed.length > 0 && !hasSearchQuery && (
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-500">
                    Recently Used
                  </h3>
                </div>
                <div className="grid grid-cols-6 md:grid-cols-8 gap-2">
                  {recentlyUsed.map((iconName) => (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() => handleIconSelect(iconName)}
                      className={clsx(
                        'aspect-square rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition-colors flex items-center justify-center',
                        selectedIcon === iconName && 'bg-blue-100 dark:bg-blue-500/20 ring-2 ring-blue-500'
                      )}
                      aria-label={`Select ${iconName} icon`}
                    >
                      <IconRenderer
                        icon={iconName}
                        className={clsx(
                          'text-3xl',
                          selectedIcon === iconName
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-gray-700 dark:text-gray-300'
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Search Results Section */}
            {hasSearchQuery && (
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-500">
                    Search Results
                  </h3>
                  {isSearching && (
                    <Icon icon="ph:spinner" className="text-lg animate-spin text-gray-500" />
                  )}
                </div>
                {isSearching && filteredSearchResults.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    Searching...
                  </div>
                ) : filteredSearchResults.length === 0 ? (
                  <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    No icons found
                  </div>
                ) : (
                  <div className="grid grid-cols-6 md:grid-cols-8 gap-2">
                    {filteredSearchResults.map((result) => (
                      <button
                        key={result.name}
                        type="button"
                        onClick={() => handleIconSelect(result.name)}
                        className={clsx(
                          'aspect-square rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition-colors flex items-center justify-center',
                          selectedIcon === result.name && 'bg-blue-100 dark:bg-blue-500/20 ring-2 ring-blue-500'
                        )}
                        aria-label={`Select ${result.name} icon`}
                      >
                        <IconRenderer
                          icon={result.name}
                          className={clsx(
                            'text-3xl',
                            selectedIcon === result.name
                              ? 'text-blue-600 dark:text-blue-400'
                              : 'text-gray-700 dark:text-gray-300'
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Local Icons Section */}
            {showLocalIcons && (
              <>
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
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

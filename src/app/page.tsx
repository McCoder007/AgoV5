'use client';

import { useState, useMemo, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { useDataContext } from '@/contexts/DataContext';
import { ItemCard } from '@/components/ItemCard';
import { CalendarView } from '@/components/CalendarView';
import { ConsolidatedMenuSheet, SortMethod, ViewType } from '@/components/ConsolidatedMenuSheet';
import { NewItemSheet } from '@/components/NewItemSheet';
import { SearchHeader } from '@/components/SearchHeader';
import { SegmentedControl, ListViewType } from '@/components/SegmentedControl';
import { FilterButton } from '@/components/FilterButton';
import { SortButton } from '@/components/SortButton';
import { FilterPillsStrip } from '@/components/FilterPillsStrip';
import { SortPillsStrip } from '@/components/SortPillsStrip';
import { LogEntry, Item } from '@/lib/types';
import { groupTasksForUpcomingView } from '@/shared/utils/dateUtils';
import { useFilter } from '@/contexts/FilterContext';
import { Plus } from 'lucide-react';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';

export default function Home() {
  const pathname = usePathname();
  const { items, itemsLoading, reloadItems, categories, categoriesLoading: catsLoading, reloadCategories, allLogs, logsLoading, reloadLogsForItem, prefs, updatePrefs } = useDataContext();

  // New inline filter/sort state
  const [isFilterStripOpen, setIsFilterStripOpen] = useState(false);
  const [isSortStripOpen, setIsSortStripOpen] = useState(false);
  const [activeFilterCategories, setActiveFilterCategories] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('ago-active-filter-categories');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      }
    }
    return [];
  });

  // Legacy single category filter (for backward compatibility during transition)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('ago-active-category');
      return stored === 'all' || stored === '' ? null : stored;
    }
    return null;
  });

  const [sortMethod, setSortMethod] = useState<SortMethod>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('ago-sort-by');
      if (stored && ['recently-done', 'oldest-first', 'alphabetical', 'never-done'].includes(stored)) {
        return stored as SortMethod;
      }
    }
    return 'recently-done';
  });

  const [viewType, setViewType] = useState<ViewType>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('ago-view-type');
      if (stored === 'calendar') return 'calendar';
    }
    return 'list';
  });

  const [selectedListView, setSelectedListView] = useState<ListViewType>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('ago-selected-list-view');
      if (stored === 'upcoming') return 'upcoming';
    }
    return 'recent';
  });

  const [searchQuery, setSearchQuery] = useState(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('ago-search-query') || '';
    }
    return '';
  });

  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchQuery);
  const [scrollY, setScrollY] = useState(0);
  const headerRef = useRef<HTMLDivElement>(null);
  const isRestoringScroll = useRef(false);

  // Track if we need to restore scroll (has saved position) and if restoration is complete
  const [isScrollRestored, setIsScrollRestored] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedScrollY = sessionStorage.getItem('ago-list-scroll-y');
      // If there's a saved scroll position > 0, we need to wait for restoration
      return !savedScrollY || savedScrollY === '0';
    }
    return true;
  });
  const {
    isConsolidatedMenuOpen,
    isNewItemSheetOpen,
    openConsolidatedMenu,
    openNewItemSheet,
    closeConsolidatedMenu,
    closeNewItemSheet
  } = useFilter();

  // Keep modal open when navigating from new-item routes or if draft exists
  // Use useLayoutEffect to check before paint to prevent flash
  useLayoutEffect(() => {
    // Check if there's a draft saved (indicates modal should be open)
    if (typeof window !== 'undefined' && pathname === '/') {
      try {
        const draft = localStorage.getItem('ago-new-item-draft');
        if (draft) {
          const parsed = JSON.parse(draft);
          // If draft has any content, keep modal open
          if (parsed && (parsed.title || parsed.categoryId || parsed.noteText || parsed.pendingPhotos?.length || parsed.pendingFiles?.length)) {
            if (!isNewItemSheetOpen) {
              openNewItemSheet();
            }
          }
        }
      } catch (e) {
        // Ignore parse errors
      }
    }
  }, [pathname, isNewItemSheetOpen, openNewItemSheet]);

  // Calculate category frequency in real-time
  const categoryFrequency = useMemo(() => {
    const frequency: Record<string, number> = {};
    items.forEach(item => {
      frequency[item.categoryId] = (frequency[item.categoryId] || 0) + 1;
    });
    return frequency;
  }, [items]);

  // Persist filter states to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('ago-active-filter-categories', JSON.stringify(activeFilterCategories));
    }
  }, [activeFilterCategories]);

  // Legacy persistence (for backward compatibility)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (selectedCategory) {
        localStorage.setItem('ago-active-category', selectedCategory);
      } else {
        localStorage.setItem('ago-active-category', 'all');
      }
    }
  }, [selectedCategory]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('ago-sort-by', sortMethod);
    }
  }, [sortMethod]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('ago-view-type', viewType);
    }
  }, [viewType]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('ago-selected-list-view', selectedListView);
    }
  }, [selectedListView]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('ago-search-query', searchQuery);
    }
  }, [searchQuery]);

  // Debounce search query with 250ms delay
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Track scroll position for header shadow and persistence
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrollY(currentScrollY);

      // Don't save if we're at 0 (might be initial load before restoration)
      // or if we're in the middle of restoring
      if (!isRestoringScroll.current && currentScrollY > 0) {
        sessionStorage.setItem('ago-list-scroll-y', currentScrollY.toString());
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // We need to sort items by "most recently done".
  // Logs are now cached in DataContext - derive lastLogs from allLogs
  const lastLogs = useMemo(() => {
    const result: Record<string, LogEntry | undefined> = {};
    for (const [itemId, logs] of Object.entries(allLogs)) {
      result[itemId] = logs[0]; // logs are sorted desc by date
    }
    return result;
  }, [allLogs]);

  const [highlightedItemId, setHighlightedItemId] = useState<string | null>(null);

  // Check for last viewed item on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const lastViewedId = sessionStorage.getItem('ago-last-viewed-id');
      if (lastViewedId) {
        setHighlightedItemId(lastViewedId);
        // Clear it so it doesn't highlight again on refresh
        sessionStorage.removeItem('ago-last-viewed-id');

        // Auto-clear highlight after animation
        const timer = setTimeout(() => {
          setHighlightedItemId(null);
        }, 2500);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  // Sorting is ready once logs are loaded
  const sortingReady = !logsLoading;

  // Restore scroll position immediately using layoutEffect (before paint)
  useLayoutEffect(() => {
    if (sortingReady && typeof window !== 'undefined') {
      const savedScrollY = sessionStorage.getItem('ago-list-scroll-y');
      if (savedScrollY && savedScrollY !== '0') {
        isRestoringScroll.current = true;
        window.scrollTo(0, parseInt(savedScrollY, 10));
        // Use requestAnimationFrame to ensure scroll happens before we show content
        requestAnimationFrame(() => {
          isRestoringScroll.current = false;
          setIsScrollRestored(true);
        });
      } else {
        // No scroll to restore, mark as ready immediately
        setIsScrollRestored(true);
      }
    }
  }, [sortingReady]);

  const sortedItems = useMemo(() => {
    if (!sortingReady) return [];

    let filtered = items;

    // Apply search filter (matches title, category name, item notes, and log notes)
    if (debouncedSearchQuery.trim()) {
      const query = debouncedSearchQuery.toLowerCase().trim();
      filtered = filtered.filter(item => {
        const category = categories.find(c => c.id === item.categoryId);
        const categoryName = category?.name || '';
        const titleMatch = item.title.toLowerCase().includes(query);
        const categoryMatch = categoryName.toLowerCase().includes(query);

        // Search in item notes
        const itemNotesMatch = item.notes?.text?.toLowerCase().includes(query) || false;

        // Search in log notes
        const itemLogs = allLogs[item.id] || [];
        const noteMatch = itemLogs.some(log =>
          log.note?.toLowerCase().includes(query)
        );

        return titleMatch || categoryMatch || itemNotesMatch || noteMatch;
      });
    }

    // Apply multi-category filter (OR logic)
    if (activeFilterCategories.length > 0) {
      filtered = filtered.filter(item => 
        activeFilterCategories.includes(item.categoryId)
      );
    } else if (selectedCategory) {
      // Legacy single category filter (for backward compatibility)
      filtered = filtered.filter(i => i.categoryId === selectedCategory);
    }

    const sorted = filtered.sort((a, b) => {
      const logA = lastLogs[a.id];
      const logB = lastLogs[b.id];

      switch (sortMethod) {
        case 'recently-done': {
          // Newest First: lastDone desc; Never Done items at bottom
          if (!logA && !logB) return a.title.localeCompare(b.title); // Both never done, alphabetical
          if (!logA) return 1;  // A never done, goes to bottom
          if (!logB) return -1; // B never done, goes to bottom
          // Both have logs, sort by date desc (newest first)
          const recentDateCompare = logB.date.localeCompare(logA.date);
          if (recentDateCompare !== 0) return recentDateCompare;
          // Same date, sort by createdAt desc (most recently completed first)
          return logB.createdAt.localeCompare(logA.createdAt);
        }

        case 'oldest-first': {
          // Oldest First: lastDone asc; Never Done items at bottom
          if (!logA && !logB) return a.title.localeCompare(b.title); // Both never done, alphabetical
          if (!logA) return 1;  // A never done, goes to bottom
          if (!logB) return -1; // B never done, goes to bottom
          // Both have logs, sort by date asc (oldest first)
          const oldestDateCompare = logA.date.localeCompare(logB.date);
          if (oldestDateCompare !== 0) return oldestDateCompare;
          // Same date, sort by createdAt asc (earliest completed first)
          return logA.createdAt.localeCompare(logB.createdAt);
        }

        case 'alphabetical': {
          // Alphabetical: title asc; secondary stable sort by lastDone desc
          const titleCompare = a.title.localeCompare(b.title);
          if (titleCompare !== 0) return titleCompare;
          // Titles are equal, secondary sort by lastDone desc
          if (!logA && !logB) return 0;
          if (!logA) return 1;
          if (!logB) return -1;
          const alphDateCompare = logB.date.localeCompare(logA.date);
          if (alphDateCompare !== 0) return alphDateCompare;
          // Same date, sort by createdAt desc (most recently completed first)
          return logB.createdAt.localeCompare(logA.createdAt);
        }

        case 'never-done': {
          // Never Done: Never Done items first; then lastDone desc
          if (!logA && !logB) return a.title.localeCompare(b.title); // Both never done, alphabetical
          if (!logA) return -1; // A never done, goes first
          if (!logB) return 1;  // B never done, goes first
          // Both have logs, sort by date desc
          const neverDoneDateCompare = logB.date.localeCompare(logA.date);
          if (neverDoneDateCompare !== 0) return neverDoneDateCompare;
          // Same date, sort by createdAt desc (most recently completed first)
          return logB.createdAt.localeCompare(logA.createdAt);
        }

        default:
          return a.title.localeCompare(b.title);
      }
    });

    return sorted;
  }, [items, activeFilterCategories, selectedCategory, lastLogs, sortingReady, sortMethod, debouncedSearchQuery, categories, highlightedItemId]);



  const upcomingGroups = useMemo(() => {
    if (selectedListView !== 'upcoming' || !sortingReady) return null;

    const itemsWithNextDue = items.map(item => ({
      ...item,
      nextDue: item.reminder?.enabled ? item.reminder.nextDue : null
    })).filter(item => {
      // Must have a due date
      if (!item.nextDue) return false;

      // Filter by category and search if active
      const category = categories.find(c => c.id === item.categoryId);
      const categoryName = category?.name || '';
      const query = debouncedSearchQuery.toLowerCase().trim();
      const matchesSearch = !query ||
        item.title.toLowerCase().includes(query) ||
        categoryName.toLowerCase().includes(query);
      // Apply category filter: multi-select OR logic, or legacy single category
      const matchesCategory = 
        (activeFilterCategories.length === 0 && !selectedCategory) ||
        (activeFilterCategories.length > 0 && activeFilterCategories.includes(item.categoryId)) ||
        (activeFilterCategories.length === 0 && selectedCategory && item.categoryId === selectedCategory);
      return matchesSearch && matchesCategory;
    });

    return groupTasksForUpcomingView(itemsWithNextDue);
  }, [items, selectedListView, sortingReady, debouncedSearchQuery, activeFilterCategories, selectedCategory, categories]);

  // Create composite animation key that changes when view or filters change
  const animationKey = useMemo(() => {
    const filterKey = [...activeFilterCategories].sort().join(',');
    return `${selectedListView}-${filterKey || 'all'}`;
  }, [selectedListView, activeFilterCategories]);

  // Calculate if filters are active (for blue dot indicator)
  const hasActiveFilters = activeFilterCategories.length > 0 || selectedCategory !== null || sortMethod !== 'recently-done';

  // Get category name for title (legacy, for backward compatibility)
  const selectedCategoryName = useMemo(() => {
    if (activeFilterCategories.length === 1) {
      const cat = categories.find(c => c.id === activeFilterCategories[0]);
      return cat?.name || null;
    }
    if (!selectedCategory) return null;
    return categories.find(c => c.id === selectedCategory)?.name || null;
  }, [activeFilterCategories, selectedCategory, categories]);

  // Filter button handlers
  const handleToggleFilterStrip = useCallback(() => {
    setIsFilterStripOpen(prev => !prev);
    setIsSortStripOpen(false); // Close sort strip when opening filter
  }, []);

  const handleToggleSortStrip = useCallback(() => {
    setIsSortStripOpen(prev => !prev);
    setIsFilterStripOpen(false); // Close filter strip when opening sort
  }, []);

  const handleToggleCategory = useCallback((categoryId: string) => {
    setActiveFilterCategories(prev => 
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
    // Clear legacy single category filter when using new multi-filter
    if (selectedCategory) {
      setSelectedCategory(null);
    }
  }, [selectedCategory]);

  const handleClearFilters = useCallback(() => {
    setActiveFilterCategories([]);
    setSelectedCategory(null);
  }, []);

  const handleSortChange = useCallback((sort: SortMethod) => {
    setSortMethod(sort);
    setIsSortStripOpen(false);
  }, []);

  if (itemsLoading || catsLoading || !sortingReady) {
    // If we already have items (from context/previous fetch), don't show the full-screen loader
    // This prevents the "flash" when navigating back
    if (items.length > 0) {
      return null; // Or return the JSX below without the loading check if we want to be even safer
    }

    return (
      <div className="flex items-center justify-center min-h-screen bg-background text-foreground">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <div
      className={clsx(
        "flex flex-col h-[100dvh] bg-background overflow-hidden",
        isScrollRestored ? "reveal-content" : "reveal-hidden"
      )}
    >
      {/* Fixed Header - Compact 52px design */}
      <div
        ref={headerRef}
        className={`z-30 ago-sticky-header bg-white dark:bg-background transition-shadow ${scrollY > 0 ? 'shadow-sm' : ''
          }`}
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        {/* Top Bar: Menu + Logo + Search (32px height) */}
        <div className="px-4 pt-3 pb-2 mb-4">
          <SearchHeader
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onMenuClick={openConsolidatedMenu}
          />
        </div>

        {/* Tab Section: Tabs + Filter + Sort (36px height) */}
        {viewType === 'list' && (
          <div className="px-4 pb-2">
            <div className="flex items-center gap-3">
              {/* Segmented Control - Compact */}
              <SegmentedControl
                activeView={selectedListView}
                onChange={setSelectedListView}
                wrapperClassName="flex-1"
                containerClassName="flex w-full h-10 p-[2px] rounded-[10px] bg-[#e5e5ea] dark:bg-[#1c1c1e] gap-[2px]"
              />

              {/* Filter Button */}
              <FilterButton
                isActive={isFilterStripOpen}
                activeCount={activeFilterCategories.length}
                onClick={handleToggleFilterStrip}
                onBadgeClick={handleClearFilters}
              />

              {/* Sort Button */}
              <SortButton
                isActive={isSortStripOpen}
                onClick={handleToggleSortStrip}
                isNonDefault={sortMethod !== 'recently-done'}
              />
            </div>
          </div>
        )}

        {/* Filter Pills Strip */}
        {viewType === 'list' && (
          <FilterPillsStrip
            isOpen={isFilterStripOpen}
            categories={categories}
            activeCategories={activeFilterCategories}
            categoryFrequency={categoryFrequency}
            onToggleCategory={handleToggleCategory}
          />
        )}

        {/* Sort Pills Strip */}
        {viewType === 'list' && (
          <SortPillsStrip
            isOpen={isSortStripOpen}
            currentSort={sortMethod}
            onSortChange={handleSortChange}
          />
        )}
      </div>

      {/* Content Area - with padding for header and FAB */}
      <div className="flex-1 px-3 py-2 space-y-2 overflow-y-auto" style={{
        paddingTop: '0.5rem',
        paddingBottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))'
      }}>
        {viewType === 'calendar' ? (
          <CalendarView
            items={items}
            categories={categories}
            allLogs={allLogs}
            selectedCategory={selectedCategory}
            searchQuery={debouncedSearchQuery}
            density={prefs.density}
          />
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-6">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
              <Plus className="text-gray-400" size={32} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No items yet</h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
              Add an item to start tracking when you last did it.
            </p>
          </div>
        ) : sortedItems.length === 0 ? (
          <div className="text-center py-20 text-gray-500 dark:text-gray-400 px-6">
            {debouncedSearchQuery.trim() || selectedCategory
              ? 'No items found matching your search or filters.'
              : 'No items in this category.'}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {selectedListView === 'recent' ? (
              <motion.div
                key={animationKey}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
              >
                {sortedItems.map(item => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    density={prefs.density}
                    isHighlighted={highlightedItemId === item.id}
                    listViewType="recent"
                    onDone={(actionType) => {
                      reloadItems();
                      if (actionType === 'undo') {
                        setHighlightedItemId(item.id);
                        setTimeout(() => setHighlightedItemId(null), 800);
                      }
                    }}
                  />
                ))}
              </motion.div>
            ) : upcomingGroups ? (
              <motion.div
                key={animationKey}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
              >
                <div className="space-y-8">
                  {Object.entries({
                    'Overdue': upcomingGroups.overdue,
                    'This Week': upcomingGroups.thisWeek,
                    'Next Month': upcomingGroups.nextMonth,
                    'Later': upcomingGroups.later
                  }).map(([title, groupItems], index) => groupItems.length > 0 && (
                    <div key={title} style={{ marginTop: index === 0 ? 0 : '24px' }}>
                      <div className="flex items-baseline mb-3 px-1">
                        <h2 className="text-[12px] font-medium uppercase tracking-[0.5px] text-black/50 dark:text-white/50 leading-none">{title}</h2>

                      </div>
                      <div className="space-y-3">
                        {groupItems.map((item: Item) => (
                          <ItemCard
                            key={item.id}
                            item={item}
                            density={prefs.density}
                            isHighlighted={highlightedItemId === item.id}
                            listViewType="upcoming"
                            onDone={(actionType) => {
                              reloadItems();
                              if (actionType === 'undo') {
                                setHighlightedItemId(item.id);
                                setTimeout(() => setHighlightedItemId(null), 800);
                              }
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={animationKey}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
              >
                {sortedItems.map(item => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    density={prefs.density}
                    isHighlighted={highlightedItemId === item.id}
                    onDone={(actionType) => {
                      reloadItems();
                      if (actionType === 'undo') {
                        setHighlightedItemId(item.id);
                        setTimeout(() => setHighlightedItemId(null), 800);
                      }
                    }}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* Floating Action Button - Uses CSS variable for primary color */}
      <button
        onClick={openNewItemSheet}
        className={clsx(
          "fixed flex items-center justify-center w-14 h-14 rounded-full text-white fab-dark transition-opacity duration-300",
          isNewItemSheetOpen && "opacity-0 pointer-events-none"
        )}
        style={{
          bottom: 'calc(32px + env(safe-area-inset-bottom, 0px))',
          right: '32px',
          backgroundColor: 'var(--color-primary)',
          boxShadow: 'var(--fab-shadow)',
          zIndex: 999,
        }}
        aria-label="Add task"
      >
        <Plus size={24} strokeWidth={1.5} />
      </button>

      <ConsolidatedMenuSheet
        isOpen={isConsolidatedMenuOpen}
        onClose={closeConsolidatedMenu}
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        sortMethod={sortMethod}
        onSortChange={setSortMethod}
        viewType={viewType}
        onViewTypeChange={setViewType}
        prefs={prefs}
        onPrefsUpdate={updatePrefs}
        items={items}
        onCategoryCreated={reloadCategories}
      />
      <NewItemSheet
        isOpen={isNewItemSheetOpen}
        onClose={closeNewItemSheet}
        onSave={(newItemId: string, logEntry?: LogEntry) => {
          // Reload items to include the new item, then reload its logs
          reloadItems();
          if (logEntry) {
            // Reload logs for the new item so it appears sorted correctly
            reloadLogsForItem(newItemId);
          }
          // Highlight the newly created item
          setHighlightedItemId(newItemId);
          setTimeout(() => {
            setHighlightedItemId(null);
          }, 2500);
        }}
        onCategoryCreated={reloadCategories}
      />
    </div>
  );
}

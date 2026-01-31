import { useMemo } from 'react';
import { Item, Category, LogEntry } from '@/lib/types';

interface UseTaskFilteringParams {
  items: Item[];
  categories: Category[];
  allLogs: Record<string, LogEntry[]>;
  searchQuery: string;
  activeFilterCategories: string[];
  selectedCategory: string | null;
}

/**
 * Custom hook for filtering tasks based on search query and category filters
 * Supports multi-category OR logic and legacy single-category filtering
 */
export function useTaskFiltering({
  items,
  categories,
  allLogs,
  searchQuery,
  activeFilterCategories,
  selectedCategory
}: UseTaskFilteringParams) {
  const filteredItems = useMemo(() => {
    let filtered = items;

    // Apply search filter (matches title, category name, item notes, and log notes)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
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

    return filtered;
  }, [items, searchQuery, categories, allLogs, activeFilterCategories, selectedCategory]);

  return filteredItems;
}

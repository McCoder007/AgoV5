import { useMemo } from 'react';
import { Item, LogEntry } from '@/lib/types';
import { SortMethod } from '@/features/navigation/components/ConsolidatedMenuSheet';

interface UseTaskSortingParams {
  items: Item[];
  sortMethod: SortMethod;
  lastLogs: Record<string, LogEntry | undefined>;
  sortingReady: boolean;
}

/**
 * Custom hook for sorting tasks based on the selected sort method
 * Supports 4 sort methods: recently-done, oldest-first, alphabetical, never-done
 */
export function useTaskSorting({
  items,
  sortMethod,
  lastLogs,
  sortingReady
}: UseTaskSortingParams) {
  const sortedItems = useMemo(() => {
    if (!sortingReady) return [];

    const sorted = [...items].sort((a, b) => {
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
  }, [items, sortMethod, lastLogs, sortingReady]);

  return sortedItems;
}

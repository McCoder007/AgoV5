import { Plus } from 'lucide-react';

interface EmptyStateProps {
  variant: 'no-items' | 'no-results';
  searchQuery?: string;
  selectedCategory?: string | null;
}

/**
 * Empty state component for the home page
 * Displays appropriate message based on whether there are no items or no search/filter results
 */
export function EmptyState({ variant, searchQuery, selectedCategory }: EmptyStateProps) {
  if (variant === 'no-items') {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center px-6">
        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
          <Plus className="text-gray-400" size={32} />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No items yet</h3>
        <p className="text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
          Add an item to start tracking when you last did it.
        </p>
      </div>
    );
  }

  return (
    <div className="text-center py-20 text-gray-500 dark:text-gray-400 px-6">
      {searchQuery?.trim() || selectedCategory
        ? 'No items found matching your search or filters.'
        : 'No items in this category.'}
    </div>
  );
}

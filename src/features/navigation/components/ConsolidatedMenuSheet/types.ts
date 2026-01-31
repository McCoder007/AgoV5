import { Category } from '@/lib/types';

export type SortMethod = 'recently-done' | 'oldest-first' | 'alphabetical' | 'never-done';
export type ViewType = 'list' | 'calendar';
export type MenuTab = 'view' | 'filter' | 'sort';

export interface ConsolidatedMenuSheetProps {
    isOpen: boolean;
    onClose: () => void;
    categories: Category[];
    selectedCategory: string | null;
    onCategoryChange: (categoryId: string | null) => void;
    sortMethod: SortMethod;
    onSortChange: (method: SortMethod) => void;
    viewType: ViewType;
    onViewTypeChange: (type: ViewType) => void;
    // Settings props
    prefs: {
        theme: 'system' | 'light' | 'dark';
        density: 'regular' | 'compact';
    };
    onPrefsUpdate: (updates: Partial<{ theme: 'system' | 'light' | 'dark'; density: 'regular' | 'compact' }>) => Promise<void>;
    items: { categoryId: string }[];
    onCategoryCreated: () => void;
}

export const SORT_OPTIONS: { value: SortMethod; label: string }[] = [
    { value: 'recently-done', label: 'Most Recent' },
    { value: 'oldest-first', label: 'Least Recent' },
    { value: 'alphabetical', label: 'Alphabetical' },
    { value: 'never-done', label: 'Never Done' },
];

import { Category } from '@/lib/types';

export type ViewMode = 'list' | 'edit';

export interface CategoryManagementSheetProps {
    isOpen: boolean;
    onClose: () => void;
    categories: Category[];
    onCategoryChange: () => void;
    items: { categoryId: string }[];
}

export interface CategoryEditorState {
    editingCategoryId: string | null;
    editName: string;
    editColor: string;
    editIcon: string;
}

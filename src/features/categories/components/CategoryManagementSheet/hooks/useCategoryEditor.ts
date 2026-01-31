import { useState, useEffect } from 'react';
import { Category } from '@/lib/types';
import { CategoryEditorState } from '../types';

interface UseCategoryEditorOptions {
    editingCategoryId: string | null;
    categories: Category[];
}

/**
 * Hook to manage category editor form state
 * Syncs edit state when switching between categories
 */
export function useCategoryEditor({ editingCategoryId, categories }: UseCategoryEditorOptions) {
    const [editName, setEditName] = useState('');
    const [editColor, setEditColor] = useState<string>('');
    const [editIcon, setEditIcon] = useState<string>('');

    // Reset edit state when entering edit mode for a category
    useEffect(() => {
        if (editingCategoryId) {
            const category = categories.find(c => c.id === editingCategoryId);
            if (category) {
                setEditName(category.name);
                setEditColor(category.color || '');
                setEditIcon(category.icon || 'ph:list-bullets-fill');
            }
        }
    }, [editingCategoryId, categories]);

    const editingCategory = editingCategoryId ? categories.find(c => c.id === editingCategoryId) : null;

    // Create preview category with current edit state
    const previewCategory: Category | null = editingCategory ? {
        ...editingCategory,
        name: editName || editingCategory.name,
        color: editColor || editingCategory.color,
        icon: editIcon || editingCategory.icon || 'ph:list-bullets-fill',
    } : null;

    return {
        editState: {
            editingCategoryId,
            editName,
            editColor,
            editIcon,
        },
        setEditName,
        setEditColor,
        setEditIcon,
        editingCategory,
        previewCategory,
    };
}

import { categoriesRepo } from '@/lib/storage/categoriesRepo';

interface UseCategoryOperationsOptions {
    onCategoryChange: () => void;
    onViewModeChange: (mode: 'list' | 'edit') => void;
    onEditingCategoryChange: (id: string | null) => void;
}

/**
 * Hook to handle category CRUD operations
 * Encapsulates database interactions and callbacks
 */
export function useCategoryOperations({
    onCategoryChange,
    onViewModeChange,
    onEditingCategoryChange,
}: UseCategoryOperationsOptions) {
    const handleDeleteCategory = async (id: string, items: { categoryId: string }[]) => {
        const itemsInCat = items.filter(i => i.categoryId === id);
        if (itemsInCat.length > 0) {
            if (!confirm(`This category has ${itemsInCat.length} items. They will be marked as "Uncategorized". Continue?`)) {
                return;
            }
        } else {
            if (!confirm('Delete this category?')) return;
        }

        // Delete the category - items will have their categoryId cleared
        // and will display as "Uncategorized" in the UI
        await categoriesRepo.delete(id);
        onViewModeChange('list');
        onEditingCategoryChange(null);
        onCategoryChange();
    };

    const handleSaveCategory = async (
        editingCategoryId: string | null,
        editName: string,
        editColor: string,
        editIcon: string
    ) => {
        if (!editingCategoryId || !editName.trim()) return;

        // Update category - items without custom icons automatically inherit this
        await categoriesRepo.update(editingCategoryId, {
            name: editName.trim(),
            color: editColor || undefined,
            icon: editIcon !== 'ph:list-bullets-fill' ? editIcon : undefined,
        });

        onViewModeChange('list');
        onEditingCategoryChange(null);
        onCategoryChange();
    };

    const handleAddCategory = async (name: string, onSuccess: () => void) => {
        if (name.trim()) {
            await categoriesRepo.create(name.trim());
            onSuccess();
            onCategoryChange();
        }
    };

    return {
        handleDeleteCategory,
        handleSaveCategory,
        handleAddCategory,
    };
}

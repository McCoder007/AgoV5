import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import clsx from 'clsx';
import { Category } from '@/lib/types';
import { CategorySquircle } from '@/shared/components/ui';
import { IconPickerModal } from '@/features/categories/components/IconPickerModal';
import { CategoryPreview } from './CategoryPreview';
import { ColorSelector } from './ColorSelector';

interface CategoryEditViewProps {
    previewCategory: Category;
    editName: string;
    editColor: string;
    editIcon: string;
    isDarkMode: boolean;
    onNameChange: (name: string) => void;
    onColorChange: (color: string) => void;
    onIconChange: (icon: string) => void;
    onSave: () => void;
    onDelete: () => void;
    onBack: () => void;
}

export function CategoryEditView({
    previewCategory,
    editName,
    editColor,
    editIcon,
    isDarkMode,
    onNameChange,
    onColorChange,
    onIconChange,
    onSave,
    onDelete,
    onBack,
}: CategoryEditViewProps) {
    const [isIconPickerOpen, setIsIconPickerOpen] = useState(false);

    const handleIconSelect = (icon: string) => {
        onIconChange(icon);
        setIsIconPickerOpen(false);
    };

    return (
        <>
            {/* Edit View Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <button
                        onClick={onBack}
                        className="p-1 -ml-2"
                    >
                        <ChevronRight size={20} className="rotate-180 text-gray-600 dark:text-gray-400" />
                    </button>
                    <h2
                        className="text-xl font-semibold"
                        style={{ color: isDarkMode ? '#ffffff' : '#000000' }}
                    >
                        Edit Category
                    </h2>
                </div>
            </div>

            <div className="space-y-6">
                {/* Section 1: Live Preview */}
                <CategoryPreview category={previewCategory} isDarkMode={isDarkMode} />

                {/* Section 2: Category Name */}
                <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>
                        Category Name
                    </label>
                    <input
                        type="text"
                        value={editName}
                        onChange={e => onNameChange(e.target.value)}
                        className={clsx(
                            "w-full bg-transparent border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-[#007aff]",
                            isDarkMode
                                ? 'text-white border-gray-600'
                                : 'text-black border-gray-300'
                        )}
                        placeholder="Category name"
                    />
                </div>

                {/* Section 3: Defaults */}
                <div className="space-y-4">
                    {/* Icon Selector */}
                    <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>
                            Default Icon
                        </label>
                        <button
                            type="button"
                            onClick={() => setIsIconPickerOpen(true)}
                            className={clsx(
                                "w-full flex items-center gap-2 p-3 rounded-xl border transition-colors",
                                isDarkMode
                                    ? 'bg-[#2c2c2e] border-gray-600 hover:bg-[#38383a]'
                                    : 'bg-[#f2f2f7] border-gray-300 hover:bg-[#e5e5ea]'
                            )}
                        >
                            <CategorySquircle
                                icon={editIcon || 'ph:list-bullets-fill'}
                                category={previewCategory}
                                size="list"
                                isDarkMode={isDarkMode}
                                ariaLabel={`${previewCategory.name} category icon`}
                            />
                            <div className="flex-1 text-left">
                                <div className="text-sm font-medium" style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>
                                    {editIcon && editIcon !== 'ph:list-bullets-fill' ? editIcon : 'Select Icon'}
                                </div>
                            </div>
                            <ChevronRight size={18} className="text-gray-400" />
                        </button>
                    </div>

                    {/* Color Selector */}
                    <ColorSelector
                        selectedColor={editColor}
                        isDarkMode={isDarkMode}
                        onColorSelect={onColorChange}
                    />
                </div>

                {/* Section 4: Delete Button */}
                <button
                    type="button"
                    onClick={onDelete}
                    className="w-full py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold transition-colors"
                >
                    Delete Category
                </button>

                {/* Save Button */}
                <button
                    type="button"
                    onClick={onSave}
                    disabled={!editName.trim()}
                    className={clsx(
                        "w-full py-3 px-4 rounded-xl font-semibold transition-colors",
                        editName.trim()
                            ? "bg-[#007aff] hover:bg-[#0051d5] text-white"
                            : "bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed"
                    )}
                >
                    Save
                </button>
            </div>

            {/* Icon Picker Modal */}
            <IconPickerModal
                isOpen={isIconPickerOpen}
                onClose={() => setIsIconPickerOpen(false)}
                selectedIcon={editIcon || 'ph:list-bullets-fill'}
                onSelect={handleIconSelect}
            />
        </>
    );
}

import { useState } from 'react';
import { Plus, X, ChevronRight } from 'lucide-react';
import clsx from 'clsx';
import { Category } from '@/lib/types';
import { getCategoryColors } from '@/shared/utils/colorUtils';
import { CategorySquircle } from '@/shared/components/ui';
import { BackButton } from '@/shared/components/layout/BackButton';

interface CategoryListViewProps {
    categories: Category[];
    isDarkMode: boolean;
    onClose: () => void;
    onCategoryClick: (category: Category) => void;
    onAddCategory: (name: string) => void;
}

export function CategoryListView({
    categories,
    isDarkMode,
    onClose,
    onCategoryClick,
    onAddCategory,
}: CategoryListViewProps) {
    const [isAdding, setIsAdding] = useState(false);
    const [newCatName, setNewCatName] = useState('');

    const handleAdd = () => {
        onAddCategory(newCatName);
        setNewCatName('');
        setIsAdding(false);
    };

    return (
        <>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <BackButton onClick={onClose} className="-ml-2" />
                    <h2
                        className="text-xl font-semibold"
                        style={{ color: isDarkMode ? '#ffffff' : '#000000' }}
                    >
                        Categories
                    </h2>
                </div>
                <button
                    onClick={() => setIsAdding(true)}
                    className="p-2 rounded-full transition-colors text-[#007aff] hover:bg-blue-50 dark:hover:bg-blue-900/20"
                    aria-label="Add category"
                >
                    <Plus size={22} />
                </button>
            </div>

            {/* Categories List */}
            <div
                className="rounded-xl overflow-hidden"
                style={{ background: isDarkMode ? '#2c2c2e' : '#f2f2f7' }}
            >
                {isAdding && (
                    <div
                        className="p-3 flex items-center gap-2 animate-in slide-in-from-top-2"
                        style={{ borderBottom: `1px solid ${isDarkMode ? '#38383a' : '#e5e5ea'}` }}
                    >
                        <input
                            autoFocus
                            type="text"
                            value={newCatName}
                            onChange={e => setNewCatName(e.target.value)}
                            placeholder="Category name"
                            className={clsx(
                                "flex-1 bg-transparent border-none rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-[#007aff]",
                                isDarkMode ? 'text-white placeholder:text-gray-500' : 'text-black placeholder:text-gray-400'
                            )}
                            onKeyDown={e => e.key === 'Enter' && handleAdd()}
                        />
                        <button onClick={handleAdd} className="text-[#007aff] font-medium px-3 text-sm">Add</button>
                        <button onClick={() => setIsAdding(false)} className="text-gray-400 px-2">
                            <X size={18} />
                        </button>
                    </div>
                )}

                {[...categories].sort((a, b) => a.name.localeCompare(b.name)).map((cat, index) => {
                    const categoryColors = getCategoryColors(cat.name, cat.color, isDarkMode);
                    const displayIcon = cat.icon || 'ph:list-bullets-fill';

                    return (
                        <button
                            key={cat.id}
                            onClick={() => onCategoryClick(cat)}
                            className="w-full p-3 flex items-center gap-2 hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-left"
                            style={{
                                borderTop: index > 0 || isAdding ? `1px solid ${isDarkMode ? '#38383a' : '#e5e5ea'}` : 'none'
                            }}
                        >
                            {/* Squircle Icon */}
                            <div className="flex-shrink-0">
                                <CategorySquircle
                                    icon={displayIcon}
                                    category={cat}
                                    size="list"
                                    isDarkMode={isDarkMode}
                                    ariaLabel={`${cat.name} category`}
                                />
                            </div>

                            {/* Category Name */}
                            <div className="flex-1 min-w-0">
                                <span
                                    className="font-semibold uppercase"
                                    style={{
                                        color: categoryColors.color,
                                        fontSize: '15px',
                                        letterSpacing: '0.3px',
                                    }}
                                >
                                    {cat.name}
                                </span>
                            </div>

                            {/* Chevron */}
                            <ChevronRight
                                size={18}
                                className="flex-shrink-0 text-gray-400"
                            />
                        </button>
                    );
                })}
            </div>
        </>
    );
}

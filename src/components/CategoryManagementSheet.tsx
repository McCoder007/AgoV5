'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Plus, X, ChevronRight, Trash2 } from 'lucide-react';
import { Icon } from '@iconify/react';
import clsx from 'clsx';
import { Category, DEFAULT_CATEGORY_COLORS } from '@/lib/types';
import { getCategoryColors, findColorVariant, getSquircleBackground, getSquircleIconColor } from '@/lib/colorUtils';
import { categoriesRepo } from '@/lib/storage/categoriesRepo';
import { itemsRepo } from '@/lib/storage/itemsRepo';
import { BackButton } from '@/components/BackButton';
import { IconRenderer } from '@/components/IconRenderer';
import { IconPickerModal } from '@/components/IconPickerModal';

interface CategoryManagementSheetProps {
    isOpen: boolean;
    onClose: () => void;
    categories: Category[];
    onCategoryChange: () => void;
    items: { categoryId: string }[];
}

type ViewMode = 'list' | 'edit';

export function CategoryManagementSheet({
    isOpen,
    onClose,
    categories,
    onCategoryChange,
    items,
}: CategoryManagementSheetProps) {
    const [viewMode, setViewMode] = useState<ViewMode>('list');
    const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
    const [isAdding, setIsAdding] = useState(false);
    const [newCatName, setNewCatName] = useState('');
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [isIconPickerOpen, setIsIconPickerOpen] = useState(false);
    
    // Edit state
    const [editName, setEditName] = useState('');
    const [editColor, setEditColor] = useState<string>('');
    const [editIcon, setEditIcon] = useState<string>('');

    const [isEntering, setIsEntering] = useState(false);
    const [shouldRender, setShouldRender] = useState(false);
    const sheetRef = useRef<HTMLDivElement>(null);
    const handleRef = useRef<HTMLDivElement>(null);
    const touchStartY = useRef<number>(0);
    const touchCurrentY = useRef<number>(0);
    const isDragging = useRef(false);

    // Detect dark mode
    useEffect(() => {
        const checkDarkMode = () => {
            setIsDarkMode(document.documentElement.classList.contains('dark'));
        };
        checkDarkMode();
        const observer = new MutationObserver(checkDarkMode);
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class'],
        });
        return () => observer.disconnect();
    }, []);

    // Handle open/close animations
    useEffect(() => {
        if (isOpen) {
            setShouldRender(true);
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    setIsEntering(true);
                });
            });
        } else if (shouldRender) {
            setIsEntering(false);
            setTimeout(() => {
                setShouldRender(false);
                setViewMode('list');
                setEditingCategoryId(null);
                setIsAdding(false);
            }, 350);
        }
    }, [isOpen, shouldRender]);

    // Reset edit state when entering edit mode
    useEffect(() => {
        if (viewMode === 'edit' && editingCategoryId) {
            const category = categories.find(c => c.id === editingCategoryId);
            if (category) {
                setEditName(category.name);
                setEditColor(category.color || '');
                setEditIcon(category.icon || 'ph:list-bullets-fill');
            }
        }
    }, [viewMode, editingCategoryId, categories]);

    // Keyboard navigation
    useEffect(() => {
        if (!isOpen || !shouldRender) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (viewMode === 'edit') {
                    setViewMode('list');
                    setEditingCategoryId(null);
                } else {
                    onClose();
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, shouldRender, onClose, viewMode]);

    // Swipe-to-close gesture
    const handleTouchStart = useCallback((e: React.TouchEvent) => {
        if (e.target === handleRef.current || handleRef.current?.contains(e.target as Node)) {
            touchStartY.current = e.touches[0].clientY;
            touchCurrentY.current = touchStartY.current;
            isDragging.current = true;
        }
    }, []);

    const handleTouchMove = useCallback((e: React.TouchEvent) => {
        if (!isDragging.current) return;
        touchCurrentY.current = e.touches[0].clientY;
        const deltaY = touchCurrentY.current - touchStartY.current;

        if (deltaY > 0 && sheetRef.current) {
            sheetRef.current.style.transform = `translateY(${deltaY}px)`;
        }
    }, []);

    const handleTouchEnd = useCallback(() => {
        if (!isDragging.current) return;
        isDragging.current = false;

        const deltaY = touchCurrentY.current - touchStartY.current;
        const velocity = Math.abs(deltaY) / 200;

        if (deltaY > 100 || velocity > 0.5) {
            if (viewMode === 'edit') {
                setViewMode('list');
                setEditingCategoryId(null);
            } else {
                onClose();
            }
        } else if (sheetRef.current) {
            sheetRef.current.style.transform = '';
        }
    }, [onClose, viewMode]);

    const handleDeleteCategory = async (id: string) => {
        const itemsInCat = items.filter(i => i.categoryId === id);
        if (itemsInCat.length > 0) {
            if (!confirm(`This category has ${itemsInCat.length} items. They will be moved to "Uncategorized". Continue?`)) {
                return;
            }

            let fallback = categories.find(c => c.name === 'Uncategorized');
            if (!fallback) {
                fallback = await categoriesRepo.create('Uncategorized');
            }

            await categoriesRepo.delete(id, fallback.id);
        } else {
            if (!confirm('Delete this category?')) return;
            await categoriesRepo.delete(id);
        }
        setViewMode('list');
        setEditingCategoryId(null);
        onCategoryChange();
    };

    const handleRowClick = (cat: Category) => {
        setEditingCategoryId(cat.id);
        setViewMode('edit');
    };

    const handleSaveCategory = async () => {
        if (!editingCategoryId || !editName.trim()) return;

        const oldCategory = categories.find(c => c.id === editingCategoryId);
        const iconChanged = oldCategory?.icon !== editIcon;

        // Update category
        await categoriesRepo.update(editingCategoryId, {
            name: editName.trim(),
            color: editColor || undefined,
            icon: editIcon !== 'ph:list-bullets-fill' ? editIcon : undefined,
        });

        // If icon changed, propagate to items without custom icons
        if (iconChanged && editIcon !== 'ph:list-bullets-fill') {
            const allItems = await itemsRepo.getAll();
            const categoryItems = allItems.filter(item => item.categoryId === editingCategoryId && !item.icon);
            
            for (const item of categoryItems) {
                await itemsRepo.update(item.id, { icon: editIcon });
            }
        }

        setViewMode('list');
        setEditingCategoryId(null);
        onCategoryChange();
    };

    const handleAddCategory = async () => {
        if (newCatName.trim()) {
            await categoriesRepo.create(newCatName.trim());
            setNewCatName('');
            setIsAdding(false);
            onCategoryChange();
        }
    };

    const handleColorSelect = (color: string) => {
        setEditColor(color);
    };

    const handleIconSelect = (icon: string) => {
        setEditIcon(icon);
        setIsIconPickerOpen(false);
    };

    if (!shouldRender) return null;

    const editingCategory = editingCategoryId ? categories.find(c => c.id === editingCategoryId) : null;
    const previewCategory: Category | null = editingCategory ? {
        ...editingCategory,
        name: editName || editingCategory.name,
        color: editColor || editingCategory.color,
        icon: editIcon || editingCategory.icon || 'ph:list-bullets-fill',
    } : null;

    const sheetContent = (
        <>
            {/* Backdrop */}
            <div
                className={clsx(
                    'fixed inset-0 z-[1001] transition-opacity',
                    isEntering ? 'opacity-100' : 'opacity-0'
                )}
                style={{
                    background: isDarkMode ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.3)',
                    transitionDuration: '0.3s',
                    transitionTimingFunction: 'ease',
                }}
                onClick={() => {
                    if (viewMode === 'edit') {
                        setViewMode('list');
                        setEditingCategoryId(null);
                    } else {
                        onClose();
                    }
                }}
                aria-hidden="true"
            />

            {/* Bottom Sheet */}
            <div
                ref={sheetRef}
                className={clsx(
                    'fixed left-0 right-0 z-[1002] transition-transform',
                    isEntering ? 'translate-y-0' : 'translate-y-full'
                )}
                style={{
                    bottom: 0,
                    background: isDarkMode ? '#1c1c1e' : '#ffffff',
                    borderTopLeftRadius: '20px',
                    borderTopRightRadius: '20px',
                    padding: '12px 16px calc(32px + env(safe-area-inset-bottom, 0px)) 16px',
                    maxHeight: '85vh',
                    overflowY: 'auto',
                    boxShadow: isDarkMode
                        ? '0 -4px 20px rgba(0, 0, 0, 0.3)'
                        : '0 -4px 20px rgba(0, 0, 0, 0.15)',
                    transitionDuration: '0.4s',
                    transitionTimingFunction: 'cubic-bezier(0.32, 0.72, 0, 1)',
                }}
                role="dialog"
                aria-modal="true"
                aria-label={viewMode === 'edit' ? 'Edit category' : 'Manage categories'}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Sheet Handle */}
                <div
                    ref={handleRef}
                    className="w-9 h-1.5 rounded-full mx-auto mb-5"
                    style={{
                        background: isDarkMode ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.2)',
                        opacity: 0.3,
                    }}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                />

                {viewMode === 'list' ? (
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
                                            "flex-1 bg-transparent border-none rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#007aff]",
                                            isDarkMode ? 'text-white placeholder:text-gray-500' : 'text-black placeholder:text-gray-400'
                                        )}
                                        onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
                                    />
                                    <button onClick={handleAddCategory} className="text-[#007aff] font-medium px-3 text-sm">Add</button>
                                    <button onClick={() => setIsAdding(false)} className="text-gray-400 px-2">
                                        <X size={18} />
                                    </button>
                                </div>
                            )}

                            {[...categories].sort((a, b) => a.name.localeCompare(b.name)).map((cat, index) => {
                                const categoryColors = getCategoryColors(cat.name, cat.color, isDarkMode);
                                const squircleBg = getSquircleBackground(cat.name, cat.color, isDarkMode);
                                const iconColor = getSquircleIconColor(cat.name, cat.color, isDarkMode);
                                const displayIcon = cat.icon || 'ph:list-bullets-fill';

                                return (
                                    <button
                                        key={cat.id}
                                        onClick={() => handleRowClick(cat)}
                                        className="w-full p-3 flex items-center gap-3 hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-left"
                                        style={{
                                            borderTop: index > 0 || isAdding ? `1px solid ${isDarkMode ? '#38383a' : '#e5e5ea'}` : 'none'
                                        }}
                                    >
                                        {/* Squircle Icon */}
                                        <div className="flex-shrink-0">
                                            <div
                                                className="w-12 h-12 rounded-lg flex items-center justify-center"
                                                style={squircleBg}
                                            >
                                                <IconRenderer
                                                    icon={displayIcon}
                                                    className="text-2xl"
                                                    style={iconColor}
                                                />
                                            </div>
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
                ) : (
                    <>
                        {/* Edit View Header */}
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => {
                                        setViewMode('list');
                                        setEditingCategoryId(null);
                                    }}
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

                        {previewCategory && (
                            <div className="space-y-6">
                                {/* Section 1: Live Preview */}
                                <div className="p-4 rounded-xl" style={{ background: isDarkMode ? '#2c2c2e' : '#f2f2f7' }}>
                                    <div className="text-xs uppercase tracking-wider mb-3 opacity-60" style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>
                                        Preview
                                    </div>
                                    <div className="flex items-center gap-3">
                                        {/* Squircle Icon */}
                                        <div className="flex-shrink-0">
                                            <div
                                                className="w-12 h-12 rounded-lg flex items-center justify-center"
                                                style={getSquircleBackground(previewCategory.name, previewCategory.color, isDarkMode)}
                                            >
                                                <IconRenderer
                                                    icon={previewCategory.icon || 'ph:list-bullets-fill'}
                                                    className="text-2xl"
                                                    style={getSquircleIconColor(previewCategory.name, previewCategory.color, isDarkMode)}
                                                />
                                            </div>
                                        </div>
                                        {/* Title and Category Label */}
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-lg font-semibold mb-1" style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>
                                                Item Name
                                            </h3>
                                            <span
                                                className="font-semibold uppercase"
                                                style={{
                                                    color: getCategoryColors(previewCategory.name, previewCategory.color, isDarkMode).color,
                                                    fontSize: '11px',
                                                    letterSpacing: '0.3px',
                                                }}
                                            >
                                                {previewCategory.name}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Section 2: Category Name */}
                                <div>
                                    <label className="block text-sm font-medium mb-2" style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>
                                        Category Name
                                    </label>
                                    <input
                                        type="text"
                                        value={editName}
                                        onChange={e => setEditName(e.target.value)}
                                        className={clsx(
                                            "w-full bg-transparent border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#007aff]",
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
                                                "w-full flex items-center gap-3 p-3 rounded-xl border transition-colors",
                                                isDarkMode
                                                    ? 'bg-[#2c2c2e] border-gray-600 hover:bg-[#38383a]'
                                                    : 'bg-[#f2f2f7] border-gray-300 hover:bg-[#e5e5ea]'
                                            )}
                                        >
                                            <div
                                                className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                                                style={getSquircleBackground(previewCategory.name, previewCategory.color, isDarkMode)}
                                            >
                                                <IconRenderer
                                                    icon={editIcon || 'ph:list-bullets-fill'}
                                                    className="text-2xl"
                                                    style={getSquircleIconColor(previewCategory.name, previewCategory.color, isDarkMode)}
                                                />
                                            </div>
                                            <div className="flex-1 text-left">
                                                <div className="text-sm font-medium" style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>
                                                    {editIcon && editIcon !== 'ph:list-bullets-fill' ? editIcon : 'Select Icon'}
                                                </div>
                                            </div>
                                            <ChevronRight size={18} className="text-gray-400" />
                                        </button>
                                    </div>

                                    {/* Color Selector */}
                                    <div>
                                        <label className="block text-sm font-medium mb-2" style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>
                                            Color
                                        </label>
                                        <div 
                                            className="flex gap-2 overflow-x-auto pb-2 color-picker-scroll"
                                            style={{
                                                paddingRight: 'calc(50% - 20px)',
                                            }}
                                        >
                                            {DEFAULT_CATEGORY_COLORS.map((color) => {
                                                const variant = findColorVariant(color);
                                                const modeColors = variant ? (isDarkMode ? variant.dark : variant.light) : null;
                                                const isSelected = editColor === color;
                                                
                                                // Theme-aware colors for halo effect
                                                const gapColor = isDarkMode ? '#1c1c1e' : '#ffffff';
                                                const ringColor = isDarkMode ? '#ffffff' : '#000000';

                                                return (
                                                    <button
                                                        key={color}
                                                        type="button"
                                                        onClick={() => handleColorSelect(color)}
                                                        className="w-11 h-11 rounded-full transition-all flex-shrink-0 flex items-center justify-center color-picker-swatch"
                                                        style={{
                                                            ...(modeColors ? {
                                                                backgroundColor: modeColors.bg,
                                                            } : { backgroundColor: color }),
                                                            ...(isSelected ? {
                                                                boxShadow: `0 0 0 3px ${gapColor}, 0 0 0 5px ${ringColor}`,
                                                                transform: 'scale(0.818)', // 36px visual (40px * 0.9)
                                                            } : {
                                                                transform: 'scale(0.909)', // 40px visual (44px * 0.909)
                                                            })
                                                        }}
                                                        title={variant ? `${variant.textColor}` : color}
                                                    >
                                                    </button>
                                                );
                                            })}
                                            <button
                                                type="button"
                                                onClick={() => handleColorSelect('')}
                                                className={clsx(
                                                    "w-11 h-11 rounded-full transition-all flex-shrink-0 flex items-center justify-center color-picker-swatch",
                                                    isDarkMode ? 'bg-gray-700' : 'bg-gray-200'
                                                )}
                                                style={{
                                                    ...(!editColor ? {
                                                        boxShadow: `0 0 0 3px ${isDarkMode ? '#1c1c1e' : '#ffffff'}, 0 0 0 5px ${isDarkMode ? '#ffffff' : '#000000'}`,
                                                        transform: 'scale(0.818)', // 36px visual (40px * 0.9)
                                                    } : {
                                                        transform: 'scale(0.909)', // 40px visual (44px * 0.909)
                                                    })
                                                }}
                                                title="Reset to semantic color"
                                            >
                                                <X size={16} className="text-gray-500" />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Section 4: Delete Button */}
                                <button
                                    type="button"
                                    onClick={() => editingCategoryId && handleDeleteCategory(editingCategoryId)}
                                    className="w-full py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold transition-colors"
                                >
                                    Delete Category
                                </button>

                                {/* Save Button */}
                                <button
                                    type="button"
                                    onClick={handleSaveCategory}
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
                        )}
                    </>
                )}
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

    if (typeof window === 'undefined') return null;
    return createPortal(sheetContent, document.body);
}

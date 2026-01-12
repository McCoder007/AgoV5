'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, Plus, Trash2, Edit2, X, Check, Palette } from 'lucide-react';
import clsx from 'clsx';
import { Category, DEFAULT_CATEGORY_COLORS } from '@/lib/types';
import { getCategoryColors, findColorVariant } from '@/lib/colorUtils';
import { categoriesRepo } from '@/lib/storage/categoriesRepo';

interface CategoryManagementSheetProps {
    isOpen: boolean;
    onClose: () => void;
    categories: Category[];
    onCategoryChange: () => void;
    items: { categoryId: string }[];
}

export function CategoryManagementSheet({
    isOpen,
    onClose,
    categories,
    onCategoryChange,
    items,
}: CategoryManagementSheetProps) {
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState('');
    const [isAdding, setIsAdding] = useState(false);
    const [newCatName, setNewCatName] = useState('');
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [editingColorId, setEditingColorId] = useState<string | null>(null);
    const [pickerPosition, setPickerPosition] = useState<Record<string, { top: number; left: number; placement: 'top' | 'bottom' }>>({});
    const colorPickerRefs = useRef<Record<string, HTMLButtonElement | null>>({});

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
            }, 350);
        }
    }, [isOpen, shouldRender]);

    // Keyboard navigation
    useEffect(() => {
        if (!isOpen || !shouldRender) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, shouldRender, onClose]);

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
            onClose();
        } else if (sheetRef.current) {
            sheetRef.current.style.transform = '';
        }
    }, [onClose]);

    // Calculate picker position when it opens
    useEffect(() => {
        if (editingColorId === null) return;

        const button = colorPickerRefs.current[editingColorId];
        if (!button) return;

        const calculatePosition = () => {
            const rect = button.getBoundingClientRect();
            const viewportHeight = window.innerHeight;
            const viewportWidth = window.innerWidth;
            const spaceBelow = viewportHeight - rect.bottom;
            const spaceAbove = rect.top;
            const pickerHeight = 180;
            const pickerWidth = 180;
            const gap = 8;

            const placement: 'top' | 'bottom' = spaceBelow < pickerHeight && spaceAbove > pickerHeight ? 'top' : 'bottom';

            let top: number;
            if (placement === 'top') {
                top = rect.top - pickerHeight - gap;
            } else {
                top = rect.bottom + gap;
            }

            let left = rect.left;
            const rightEdge = left + pickerWidth;
            if (rightEdge > viewportWidth) {
                left = viewportWidth - pickerWidth - 16;
            }
            if (left < 16) {
                left = 16;
            }

            setPickerPosition(prev => ({
                ...prev,
                [editingColorId]: { top, left, placement }
            }));
        };

        const timeoutId = setTimeout(calculatePosition, 0);
        const scrollContainer = button.closest('.overflow-y-auto');
        const handleScroll = () => calculatePosition();
        const handleResize = () => calculatePosition();

        if (scrollContainer) {
            scrollContainer.addEventListener('scroll', handleScroll, true);
        }
        window.addEventListener('scroll', handleScroll, true);
        window.addEventListener('resize', handleResize);

        return () => {
            clearTimeout(timeoutId);
            if (scrollContainer) {
                scrollContainer.removeEventListener('scroll', handleScroll, true);
            }
            window.removeEventListener('scroll', handleScroll, true);
            window.removeEventListener('resize', handleResize);
        };
    }, [editingColorId]);

    // Close color picker when clicking outside
    useEffect(() => {
        if (editingColorId === null) return;

        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (!target.closest('[data-color-picker]')) {
                setEditingColorId(null);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [editingColorId]);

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
        onCategoryChange();
    };

    const startEdit = (cat: Category) => {
        setEditingId(cat.id);
        setEditName(cat.name);
    };

    const saveEdit = async (id: string) => {
        if (editName.trim()) {
            await categoriesRepo.update(id, { name: editName.trim() });
            setEditingId(null);
            onCategoryChange();
        }
    };

    const addCategory = async () => {
        if (newCatName.trim()) {
            await categoriesRepo.create(newCatName.trim());
            setNewCatName('');
            setIsAdding(false);
            onCategoryChange();
        }
    };

    const handleColorChange = async (categoryId: string, color: string) => {
        await categoriesRepo.update(categoryId, { color });
        onCategoryChange();
        setEditingColorId(null);
    };

    if (!shouldRender) return null;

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
                onClick={onClose}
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
                aria-label="Manage categories"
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

                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={onClose}
                            className="p-2 -ml-2 rounded-full transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
                            aria-label="Back"
                        >
                            <ChevronLeft
                                size={24}
                                className={isDarkMode ? 'text-white' : 'text-black'}
                            />
                        </button>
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
                                onKeyDown={e => e.key === 'Enter' && addCategory()}
                            />
                            <button onClick={addCategory} className="text-[#007aff] font-medium px-3 text-sm">Add</button>
                            <button onClick={() => setIsAdding(false)} className="text-gray-400 px-2">
                                <X size={18} />
                            </button>
                        </div>
                    )}

                    {[...categories].sort((a, b) => a.name.localeCompare(b.name)).map((cat, index) => (
                        <div
                            key={cat.id}
                            className="p-3 flex items-center gap-3 group"
                            style={{
                                borderTop: index > 0 || isAdding ? `1px solid ${isDarkMode ? '#38383a' : '#e5e5ea'}` : 'none'
                            }}
                        >
                            {editingId === cat.id ? (
                                <div className="flex-1 flex items-center gap-2">
                                    <input
                                        type="text"
                                        value={editName}
                                        onChange={e => setEditName(e.target.value)}
                                        className={clsx(
                                            "flex-1 bg-transparent border-none rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#007aff]",
                                            isDarkMode ? 'text-white' : 'text-black'
                                        )}
                                        onKeyDown={e => e.key === 'Enter' && saveEdit(cat.id)}
                                    />
                                    <button onClick={() => saveEdit(cat.id)} className="text-green-500 p-2">
                                        <Check size={16} />
                                    </button>
                                    <button onClick={() => setEditingId(null)} className="text-gray-400 p-2">
                                        <X size={16} />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="flex-1 flex items-center gap-3">
                                        {/* Color picker */}
                                        <div className="relative" data-color-picker>
                                            <button
                                                ref={(el) => { colorPickerRefs.current[cat.id] = el; }}
                                                type="button"
                                                onClick={() => setEditingColorId(editingColorId === cat.id ? null : cat.id)}
                                                className={clsx(
                                                    "w-8 h-8 rounded-lg border-2 transition-all flex items-center justify-center",
                                                    "hover:scale-110 hover:shadow-md",
                                                    editingColorId === cat.id
                                                        ? "ring-2 ring-[#007aff] ring-offset-2 border-transparent"
                                                        : isDarkMode ? "border-gray-600" : "border-gray-300"
                                                )}
                                                style={getCategoryColors(cat.name, cat.color, isDarkMode)}
                                                title="Change color"
                                            >
                                                {!cat.color && <Palette size={14} className="text-gray-400" />}
                                            </button>
                                            {editingColorId === cat.id && pickerPosition[cat.id] && (
                                                <div
                                                    className={clsx(
                                                        "fixed z-[1100] rounded-2xl border shadow-xl p-3 min-w-[180px]",
                                                        isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                                                    )}
                                                    style={{
                                                        top: `${pickerPosition[cat.id].top}px`,
                                                        left: `${pickerPosition[cat.id].left}px`,
                                                    }}
                                                >
                                                    <div className="grid grid-cols-4 gap-2">
                                                        {DEFAULT_CATEGORY_COLORS.map((color) => {
                                                            const variant = findColorVariant(color);
                                                            const modeColors = variant ? (isDarkMode ? variant.dark : variant.light) : null;
                                                            return (
                                                                <button
                                                                    key={color}
                                                                    onClick={() => handleColorChange(cat.id, color)}
                                                                    className={clsx(
                                                                        "w-8 h-8 rounded-full border-2 transition-transform active:scale-90 relative overflow-hidden",
                                                                        cat.color === color ? "border-black dark:border-white scale-110 ring-2 ring-offset-1 ring-[#007aff]" : "border-transparent hover:scale-110"
                                                                    )}
                                                                    style={modeColors ? {
                                                                        backgroundColor: modeColors.bg,
                                                                    } : { backgroundColor: color }}
                                                                    title={variant ? `${variant.textColor}` : color}
                                                                >
                                                                    {modeColors && (
                                                                        <div
                                                                            className="absolute inset-0 flex items-center justify-center"
                                                                            style={{ color: modeColors.text }}
                                                                        >
                                                                            <div
                                                                                className="w-3 h-3 rounded-full"
                                                                                style={{ backgroundColor: modeColors.text }}
                                                                            />
                                                                        </div>
                                                                    )}
                                                                </button>
                                                            );
                                                        })}
                                                        <button
                                                            onClick={() => handleColorChange(cat.id, '')}
                                                            className={clsx(
                                                                "w-8 h-8 rounded-full border-2 transition-transform active:scale-90 flex items-center justify-center",
                                                                isDarkMode ? 'bg-gray-700' : 'bg-gray-100',
                                                                !cat.color ? "border-black dark:border-white scale-110" : "border-transparent hover:scale-110"
                                                            )}
                                                            title="Reset to semantic color"
                                                        >
                                                            <X size={14} className="text-gray-500" />
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                        <span
                                            className="font-medium"
                                            style={{ color: isDarkMode ? '#ffffff' : '#000000' }}
                                        >
                                            {cat.name}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => startEdit(cat)}
                                            className="p-1.5 text-gray-400 hover:text-[#007aff] transition-colors"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteCategory(cat.id)}
                                            className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </>
    );

    if (typeof window === 'undefined') return null;
    return createPortal(sheetContent, document.body);
}

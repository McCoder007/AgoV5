'use client';

import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { ChevronRight } from 'lucide-react';
import { Category } from '@/lib/types';
import { getCategoryColors } from '@/lib/colorUtils';
import clsx from 'clsx';
import { AppearanceSheet } from './AppearanceSheet';
import { CategoryManagementSheet } from './CategoryManagementSheet';
import { ClearDataDialog } from './ClearDataDialog';
import { BackupRestoreSheet } from './BackupRestoreSheet';
import { ToggleSwitch } from './ToggleSwitch';
import { categoriesRepo } from '@/lib/storage/categoriesRepo';
import { itemsRepo } from '@/lib/storage/itemsRepo';

export type SortMethod = 'recently-done' | 'oldest-first' | 'alphabetical' | 'never-done';
export type ViewType = 'list' | 'calendar';
export type MenuTab = 'view' | 'filter' | 'sort';

interface ConsolidatedMenuSheetProps {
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

const SORT_OPTIONS: { value: SortMethod; label: string }[] = [
    { value: 'recently-done', label: 'Most Recent' },
    { value: 'oldest-first', label: 'Least Recent' },
    { value: 'alphabetical', label: 'Alphabetical' },
    { value: 'never-done', label: 'Never Done' },
];

// Standard category order per spec
const STANDARD_CATEGORY_ORDER = ['Personal', 'Home', 'Health', 'Car', 'Finance', 'Fitness', 'People', 'Pets'];

export function ConsolidatedMenuSheet({
    isOpen,
    onClose,
    categories,
    selectedCategory,
    onCategoryChange,
    sortMethod,
    onSortChange,
    viewType,
    onViewTypeChange,
    prefs,
    onPrefsUpdate,
    items,
    onCategoryCreated,
}: ConsolidatedMenuSheetProps) {
    const [activeTab, setActiveTab] = useState<MenuTab>(() => {
        if (typeof window !== 'undefined') {
            return (localStorage.getItem('ago-menu-active-tab') as MenuTab) || 'view';
        }
        return 'view';
    });
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [isEntering, setIsEntering] = useState(false);
    const [shouldRender, setShouldRender] = useState(false);

    // Sub-sheet states
    const [isAppearanceOpen, setIsAppearanceOpen] = useState(false);
    const [isCategoryManagementOpen, setIsCategoryManagementOpen] = useState(false);
    const [isBackupRestoreOpen, setIsBackupRestoreOpen] = useState(false);
    const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);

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
            }, 400);
        }
    }, [isOpen, shouldRender]);

    // Save active tab to localStorage
    useEffect(() => {
        if (typeof window !== 'undefined' && activeTab) {
            localStorage.setItem('ago-menu-active-tab', activeTab);
        }
    }, [activeTab]);

    // Keyboard navigation
    useEffect(() => {
        if (!isOpen || !shouldRender) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
                return;
            }

            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault();
                const tabs: MenuTab[] = ['view', 'filter', 'sort'];
                const currentIndex = tabs.indexOf(activeTab);
                const nextIndex = e.key === 'ArrowLeft'
                    ? (currentIndex - 1 + tabs.length) % tabs.length
                    : (currentIndex + 1) % tabs.length;
                setActiveTab(tabs[nextIndex]);
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, shouldRender, activeTab, onClose]);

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

    const handleCategorySelect = useCallback((categoryId: string | null) => {
        onCategoryChange(categoryId);
        setTimeout(() => {
            onClose();
        }, 300);
    }, [onCategoryChange, onClose]);

    const handleSortSelect = useCallback((method: SortMethod) => {
        onSortChange(method);
        setTimeout(() => {
            onClose();
        }, 300);
    }, [onSortChange, onClose]);

    // Organize categories: standard first, then user-created
    const organizedCategories = useMemo(() => {
        const standard: (Category | undefined)[] = new Array(STANDARD_CATEGORY_ORDER.length);
        const userCreated: Category[] = [];

        categories.forEach(cat => {
            const index = STANDARD_CATEGORY_ORDER.indexOf(cat.name);
            if (index >= 0) {
                standard[index] = cat;
            } else {
                userCreated.push(cat);
            }
        });

        return [
            ...standard.filter((cat): cat is Category => cat !== undefined),
            ...userCreated.sort((a, b) => a.name.localeCompare(b.name))
        ];
    }, [categories]);

    if (!shouldRender) return null;

    const sheetContent = (
        <>
            {/* Backdrop */}
            <div
                className={clsx(
                    'fixed inset-0 z-[999] transition-opacity',
                    isEntering ? 'opacity-100' : 'opacity-0'
                )}
                style={{
                    background: isDarkMode ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.5)',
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
                    'fixed left-0 right-0 z-[1000] transition-transform',
                    isEntering ? 'translate-y-0' : 'translate-y-full'
                )}
                style={{
                    bottom: 0,
                    maxWidth: '600px',
                    margin: '0 auto',
                    background: isDarkMode ? 'var(--surface-secondary)' : '#ffffff',
                    borderTopLeftRadius: 'var(--radius-xl)',
                    borderTopRightRadius: 'var(--radius-xl)',
                    maxHeight: '85vh',
                    overflowY: 'auto',
                    boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.3)',
                    transitionDuration: 'var(--duration-sheet)',
                    transitionTimingFunction: 'var(--easing-sheet)',
                    WebkitOverflowScrolling: 'touch',
                }}
                role="dialog"
                aria-modal="true"
                aria-label="Menu Options"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Menu Header */}
                <div
                    className="sticky top-0 z-10 pt-3 pb-5 text-center"
                    style={{
                        background: isDarkMode ? '#1c1c1e' : '#ffffff',
                        borderBottom: '1px solid transparent'
                    }}
                >
                    {/* Sheet Handle */}
                    <div
                        ref={handleRef}
                        className="w-9 h-1.5 rounded-full mx-auto"
                        style={{
                            background: isDarkMode ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.2)',
                            opacity: 0.3,
                        }}
                        onTouchStart={handleTouchStart}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={handleTouchEnd}
                    />
                </div>

                {/* Tab Bar */}
                <div
                    className="flex gap-1 mx-4 mb-5 rounded-xl p-1"
                    style={{
                        background: isDarkMode ? '#2c2c2e' : '#f2f2f7',
                    }}
                    role="tablist"
                    aria-label="Menu sections"
                >
                    {(['view', 'filter', 'sort'] as MenuTab[]).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={clsx(
                                'flex-1 py-2.5 text-center rounded-lg text-[15px] font-medium transition-all border-none cursor-pointer',
                                '-webkit-tap-highlight-color: transparent'
                            )}
                            style={{
                                background: activeTab === tab
                                    ? (isDarkMode ? '#3a3a3c' : '#ffffff')
                                    : 'transparent',
                                color: activeTab === tab
                                    ? (isDarkMode ? '#ffffff' : '#000000')
                                    : '#8e8e93',
                                boxShadow: activeTab === tab ? '0 1px 3px rgba(0, 0, 0, 0.1)' : 'none',
                            }}
                            role="tab"
                            aria-selected={activeTab === tab}
                            aria-controls={`${tab}-panel`}
                            id={`${tab}-tab`}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="px-4 pb-5">
                    {/* View Tab */}
                    <div
                        role="tabpanel"
                        id="view-panel"
                        aria-labelledby="view-tab"
                        hidden={activeTab !== 'view'}
                        className={activeTab === 'view' ? 'animate-in fade-in slide-in-from-bottom-2 duration-200' : ''}
                    >
                        <h3
                            className="text-xs font-semibold uppercase tracking-wide mb-3 px-1"
                            style={{ color: '#8e8e93', letterSpacing: '0.5px' }}
                        >
                            View Type
                        </h3>
                        <div className="grid grid-cols-2 gap-3">
                            {/* List Option */}
                            <button
                                onClick={() => {
                                    onViewTypeChange('list');
                                    setTimeout(() => onClose(), 300);
                                }}
                                className="rounded-xl py-7 px-5 flex flex-col items-center gap-2.5 border-2 transition-all cursor-pointer"
                                style={{
                                    background: viewType === 'list'
                                        ? 'rgba(0, 122, 255, 0.12)'
                                        : (isDarkMode ? '#2c2c2e' : '#f2f2f7'),
                                    borderColor: viewType === 'list' ? '#007aff' : 'transparent',
                                    color: viewType === 'list' ? '#007aff' : (isDarkMode ? '#ffffff' : '#000000'),
                                }}
                            >
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="3" y1="6" x2="21" y2="6" />
                                    <line x1="3" y1="12" x2="21" y2="12" />
                                    <line x1="3" y1="18" x2="21" y2="18" />
                                </svg>
                                <span className="text-[15px] font-medium">List</span>
                            </button>

                            {/* Calendar Option */}
                            <button
                                onClick={() => {
                                    onViewTypeChange('calendar');
                                    setTimeout(() => onClose(), 300);
                                }}
                                className="rounded-xl py-7 px-5 flex flex-col items-center gap-2.5 border-2 transition-all cursor-pointer"
                                style={{
                                    background: viewType === 'calendar'
                                        ? 'rgba(0, 122, 255, 0.12)'
                                        : (isDarkMode ? '#2c2c2e' : '#f2f2f7'),
                                    borderColor: viewType === 'calendar' ? '#007aff' : 'transparent',
                                    color: viewType === 'calendar' ? '#007aff' : (isDarkMode ? '#ffffff' : '#000000'),
                                }}
                            >
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                    <line x1="3" y1="10" x2="21" y2="10" />
                                    <line x1="9" y1="4" x2="9" y2="8" />
                                    <line x1="15" y1="4" x2="15" y2="8" />
                                </svg>
                                <span className="text-[15px] font-medium">Calendar</span>
                            </button>
                        </div>
                    </div>

                    {/* Filter Tab */}
                    <div
                        role="tabpanel"
                        id="filter-panel"
                        aria-labelledby="filter-tab"
                        hidden={activeTab !== 'filter'}
                        className={activeTab === 'filter' ? 'animate-in fade-in slide-in-from-bottom-2 duration-200' : ''}
                    >
                        <h3
                            className="text-xs font-semibold uppercase tracking-wide mb-3 px-1"
                            style={{ color: '#8e8e93', letterSpacing: '0.5px' }}
                        >
                            Category
                        </h3>
                        <div className="grid grid-cols-3 gap-2">
                            {/* All Option */}
                            <button
                                onClick={() => handleCategorySelect(null)}
                                className="rounded-xl py-3 px-2.5 text-center text-sm font-medium transition-all border-2 cursor-pointer"
                                style={{
                                    background: selectedCategory === null
                                        ? 'rgba(0, 122, 255, 0.12)'
                                        : (isDarkMode ? '#2c2c2e' : '#f2f2f7'),
                                    borderColor: selectedCategory === null ? '#007aff' : 'transparent',
                                    color: selectedCategory === null ? '#007aff' : (isDarkMode ? '#ffffff' : '#000000'),
                                }}
                                data-category="all"
                            >
                                All
                            </button>

                            {/* Category Options */}
                            {organizedCategories.map((cat) => {
                                const isSelected = selectedCategory === cat.id;
                                const colors = getCategoryColors(cat.name, cat.color, isDarkMode);

                                return (
                                    <button
                                        key={cat.id}
                                        onClick={() => handleCategorySelect(cat.id)}
                                        className="rounded-xl py-3 px-2.5 text-center text-sm font-medium transition-all border-2 cursor-pointer truncate"
                                        style={isSelected ? {
                                            backgroundColor: isDarkMode
                                                ? colors.backgroundColor.replace('0.25', '0.2').replace('0.15', '0.2')
                                                : colors.backgroundColor.replace('0.5', '0.15').replace('0.15', '0.15'),
                                            color: colors.color,
                                            borderColor: isDarkMode
                                                ? `${colors.color}30`
                                                : `${colors.color}40`,
                                        } : {
                                            background: isDarkMode ? '#2c2c2e' : '#f2f2f7',
                                            borderColor: 'transparent',
                                            color: isDarkMode ? '#ffffff' : '#000000',
                                        }}
                                        data-category={cat.name.toLowerCase()}
                                    >
                                        {cat.name}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Sort Tab */}
                    <div
                        role="tabpanel"
                        id="sort-panel"
                        aria-labelledby="sort-tab"
                        hidden={activeTab !== 'sort'}
                        className={activeTab === 'sort' ? 'animate-in fade-in slide-in-from-bottom-2 duration-200' : ''}
                    >
                        <h3
                            className="text-xs font-semibold uppercase tracking-wide mb-3 px-1"
                            style={{ color: '#8e8e93', letterSpacing: '0.5px' }}
                        >
                            Sort By
                        </h3>
                        <div
                            className="flex flex-col rounded-xl overflow-hidden"
                            style={{ background: isDarkMode ? '#2c2c2e' : '#f2f2f7' }}
                        >
                            {SORT_OPTIONS.map((option, index) => {
                                const isSelected = sortMethod === option.value;
                                return (
                                    <button
                                        key={option.value}
                                        onClick={() => handleSortSelect(option.value)}
                                        className="py-4 px-5 flex justify-between items-center transition-all cursor-pointer text-left"
                                        style={{
                                            borderTop: index > 0 ? `1px solid ${isDarkMode ? '#38383a' : '#e5e5ea'}` : 'none',
                                            color: isSelected ? '#007aff' : (isDarkMode ? '#ffffff' : '#000000'),
                                        }}
                                    >
                                        <span className="text-base font-normal">{option.label}</span>
                                        <svg
                                            width="20"
                                            height="20"
                                            viewBox="0 0 20 20"
                                            fill="none"
                                            style={{ opacity: isSelected ? 1 : 0, transition: 'opacity 0.2s ease' }}
                                        >
                                            <path
                                                d="M4 10l4 4 8-8"
                                                stroke="#007aff"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Settings Section */}
                <div
                    className="mt-7 pt-6 px-4"
                    style={{
                        borderTop: `1px solid ${isDarkMode ? '#38383a' : '#e5e5ea'}`,
                        paddingBottom: 'calc(24px + env(safe-area-inset-bottom, 0px))'
                    }}
                >
                    <h3
                        className="text-xs font-semibold uppercase tracking-wide mb-3 px-1"
                        style={{ color: '#8e8e93', letterSpacing: '0.5px' }}
                    >
                        Settings
                    </h3>
                    <div
                        className="flex flex-col rounded-xl overflow-hidden"
                        style={{ background: isDarkMode ? '#2c2c2e' : '#f2f2f7' }}
                    >
                        <button
                            onClick={() => setIsAppearanceOpen(true)}
                            className="py-4 px-5 flex justify-between items-center transition-all cursor-pointer text-left"
                            style={{ color: isDarkMode ? '#ffffff' : '#000000' }}
                        >
                            <span className="text-base font-normal">Appearance</span>
                            <ChevronRight size={20} style={{ color: '#8e8e93' }} />
                        </button>

                        <button
                            onClick={() => setIsCategoryManagementOpen(true)}
                            className="py-4 px-5 flex justify-between items-center transition-all cursor-pointer text-left"
                            style={{
                                borderTop: `1px solid ${isDarkMode ? '#38383a' : '#e5e5ea'}`,
                                color: isDarkMode ? '#ffffff' : '#000000',
                            }}
                        >
                            <span className="text-base font-normal">Manage Categories</span>
                            <ChevronRight size={20} style={{ color: '#8e8e93' }} />
                        </button>

                        <button
                            onClick={() => setIsBackupRestoreOpen(true)}
                            className="py-4 px-5 flex justify-between items-center transition-all cursor-pointer text-left"
                            style={{
                                borderTop: `1px solid ${isDarkMode ? '#38383a' : '#e5e5ea'}`,
                                color: isDarkMode ? '#ffffff' : '#000000',
                            }}
                        >
                            <span className="text-base font-normal">Backup & Restore</span>
                            <ChevronRight size={20} style={{ color: '#8e8e93' }} />
                        </button>

                        <button
                            onClick={async () => {
                                if (confirm('Reset all default category icons and clear item icon overrides?')) {
                                    await categoriesRepo.resetDefaultCategoryIcons();
                                    await itemsRepo.clearAllItemIcons();
                                    onCategoryCreated(); // Refresh categories
                                    onClose();
                                    // Force a soft reload to refresh items
                                    window.location.reload();
                                }
                            }}
                            className="py-4 px-5 flex justify-between items-center transition-all cursor-pointer text-left"
                            style={{
                                borderTop: `1px solid ${isDarkMode ? '#38383a' : '#e5e5ea'}`,
                                color: isDarkMode ? '#ffffff' : '#000000',
                            }}
                        >
                            <span className="text-base font-normal">Reset Category Icons</span>
                            <ChevronRight size={20} style={{ color: '#8e8e93' }} />
                        </button>

                        <button
                            onClick={() => setIsClearDialogOpen(true)}
                            className="py-4 px-5 flex justify-between items-center transition-all cursor-pointer text-left"
                            style={{
                                borderTop: `1px solid ${isDarkMode ? '#38383a' : '#e5e5ea'}`,
                                color: isDarkMode ? '#ffffff' : '#000000',
                            }}
                        >
                            <span className="text-base font-normal">Clear All Data</span>
                            <ChevronRight size={20} style={{ color: '#8e8e93' }} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Sub-sheets */}
            <AppearanceSheet
                isOpen={isAppearanceOpen}
                onClose={() => setIsAppearanceOpen(false)}
                prefs={prefs}
                onPrefsUpdate={onPrefsUpdate}
                onAppearanceChangeComplete={() => {
                    setIsAppearanceOpen(false);
                    onClose();
                }}
            />

            <CategoryManagementSheet
                isOpen={isCategoryManagementOpen}
                onClose={() => setIsCategoryManagementOpen(false)}
                categories={categories}
                onCategoryChange={onCategoryCreated}
                items={items}
            />

            <BackupRestoreSheet
                isOpen={isBackupRestoreOpen}
                onClose={() => setIsBackupRestoreOpen(false)}
            />

            <ClearDataDialog
                isOpen={isClearDialogOpen}
                onClose={() => setIsClearDialogOpen(false)}
                onCleared={() => {
                    setIsClearDialogOpen(false);
                    onClose();
                }}
            />
        </>
    );

    if (typeof window === 'undefined') return null;
    return createPortal(sheetContent, document.body);
}

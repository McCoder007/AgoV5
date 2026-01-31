'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import { ConsolidatedMenuSheetProps, MenuTab } from './types';
import { useDarkMode } from '@/shared/hooks/useDarkMode';
import { useSheetAnimation } from '@/shared/hooks/useSheetAnimation';
import { useSwipeToClose } from '@/shared/hooks/useSwipeToClose';
import { useSubSheets } from './hooks/useSubSheets';
import { ViewTypeSelector } from './components/ViewTypeSelector';
import { SettingsSection } from './components/SettingsSection';

export * from './types';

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
    const [activeTab, setActiveTab] = useState<MenuTab>('view');
    const isDarkMode = useDarkMode();
    const { isEntering, shouldRender } = useSheetAnimation(isOpen);
    const { sheetRef, handleRef, touchHandlers } = useSwipeToClose({ onClose });
    const subSheets = useSubSheets();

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
                // Only 'view' tab remains, so no navigation needed
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, shouldRender, activeTab, onClose]);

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
                        {...touchHandlers}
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
                    {/* Only View tab - filter and sort moved to inline buttons */}
                    <button
                        onClick={() => setActiveTab('view')}
                        className={clsx(
                            'flex-1 py-2.5 text-center rounded-lg text-[15px] font-medium transition-all border-none cursor-pointer',
                            '-webkit-tap-highlight-color: transparent'
                        )}
                        style={{
                            background: activeTab === 'view'
                                ? (isDarkMode ? '#3a3a3c' : '#ffffff')
                                : 'transparent',
                            color: activeTab === 'view'
                                ? (isDarkMode ? '#ffffff' : '#000000')
                                : '#8e8e93',
                            boxShadow: activeTab === 'view' ? '0 1px 3px rgba(0, 0, 0, 0.1)' : 'none',
                        }}
                        role="tab"
                        aria-selected={activeTab === 'view'}
                        aria-controls="view-panel"
                        id="view-tab"
                    >
                        View
                    </button>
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
                        <ViewTypeSelector
                            viewType={viewType}
                            isDarkMode={isDarkMode}
                            onViewTypeChange={onViewTypeChange}
                            onClose={onClose}
                        />
                    </div>
                </div>

                {/* Settings Section */}
                <SettingsSection
                    isDarkMode={isDarkMode}
                    prefs={prefs}
                    onPrefsUpdate={onPrefsUpdate}
                    categories={categories}
                    items={items}
                    onCategoryCreated={onCategoryCreated}
                    onClose={onClose}
                    subSheets={subSheets}
                />
            </div>
        </>
    );

    if (typeof window === 'undefined') return null;
    return createPortal(sheetContent, document.body);
}

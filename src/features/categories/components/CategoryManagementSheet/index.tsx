'use client';

import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import { useDarkMode } from '@/shared/hooks/useDarkMode';
import { useSheetAnimation } from '@/shared/hooks/useSheetAnimation';
import { useSwipeToClose } from '@/shared/hooks/useSwipeToClose';
import { useCategoryEditor } from './hooks/useCategoryEditor';
import { useCategoryOperations } from './hooks/useCategoryOperations';
import { CategoryManagementSheetProps, ViewMode } from './types';
import { CategoryListView } from './components/CategoryListView';
import { CategoryEditView } from './components/CategoryEditView';

export function CategoryManagementSheet({
    isOpen,
    onClose,
    categories,
    onCategoryChange,
    items,
}: CategoryManagementSheetProps) {
    const [viewMode, setViewMode] = useState<ViewMode>('list');
    const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);

    const isDarkMode = useDarkMode();
    const { isEntering, shouldRender } = useSheetAnimation(isOpen);

    const {
        editState,
        setEditName,
        setEditColor,
        setEditIcon,
        previewCategory,
    } = useCategoryEditor({ editingCategoryId, categories });

    const { handleDeleteCategory, handleSaveCategory, handleAddCategory } = useCategoryOperations({
        onCategoryChange,
        onViewModeChange: setViewMode,
        onEditingCategoryChange: setEditingCategoryId,
    });

    const handleClose = useCallback(() => {
        if (viewMode === 'edit') {
            setViewMode('list');
            setEditingCategoryId(null);
        } else {
            onClose();
        }
    }, [viewMode, onClose]);

    const { sheetRef, handleRef, touchHandlers } = useSwipeToClose({ onClose: handleClose });

    // Reset view mode when closing
    useEffect(() => {
        if (!isOpen && !shouldRender) {
            setViewMode('list');
            setEditingCategoryId(null);
        }
    }, [isOpen, shouldRender]);

    // Keyboard navigation
    useEffect(() => {
        if (!isOpen || !shouldRender) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                handleClose();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, shouldRender, handleClose]);

    const handleCategoryClick = (cat: typeof categories[number]) => {
        setEditingCategoryId(cat.id);
        setViewMode('edit');
    };

    const handleSave = () => {
        handleSaveCategory(
            editState.editingCategoryId,
            editState.editName,
            editState.editColor,
            editState.editIcon
        );
    };

    const handleDelete = () => {
        if (editingCategoryId) {
            handleDeleteCategory(editingCategoryId, items);
        }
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
                onClick={handleClose}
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
                    {...touchHandlers}
                />

                {viewMode === 'list' ? (
                    <CategoryListView
                        categories={categories}
                        isDarkMode={isDarkMode}
                        onClose={onClose}
                        onCategoryClick={handleCategoryClick}
                        onAddCategory={(name) => handleAddCategory(name, () => {})}
                    />
                ) : previewCategory ? (
                    <CategoryEditView
                        previewCategory={previewCategory}
                        editName={editState.editName}
                        editColor={editState.editColor}
                        editIcon={editState.editIcon}
                        isDarkMode={isDarkMode}
                        onNameChange={setEditName}
                        onColorChange={setEditColor}
                        onIconChange={setEditIcon}
                        onSave={handleSave}
                        onDelete={handleDelete}
                        onBack={() => {
                            setViewMode('list');
                            setEditingCategoryId(null);
                        }}
                    />
                ) : null}
            </div>
        </>
    );

    if (typeof window === 'undefined') return null;
    return createPortal(sheetContent, document.body);
}

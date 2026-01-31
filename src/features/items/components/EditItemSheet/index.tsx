'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import clsx from 'clsx';
import { useCategories } from '@/hooks/useData';
import { useDataContext } from '@/contexts/DataContext';
import { useDarkMode } from '@/shared/hooks/useDarkMode';
import { useSheetAnimation } from '@/shared/hooks/useSheetAnimation';
import { CloseButton } from '@/shared/components/layout/CloseButton';
import { ThreeDotMenu } from '@/shared/components/feedback/ThreeDotMenu';
import { ReminderIntervalSection } from '@/features/items/components/ReminderIntervalSection';
import { CategoryPicker } from '@/features/categories/components/CategoryPicker';
import { IconPickerModal } from '@/features/categories/components/IconPickerModal';
import { CATEGORY_DEFAULT_ICONS } from '@/lib/categoryConstants';
import { EditItemSheetProps } from './types';
import { useItemInitialization } from './hooks/useItemInitialization';
import { useEditItemForm } from './hooks/useEditItemForm';
import { DeleteConfirmationModal } from './components/DeleteConfirmationModal';
import { IconSelectorRow } from './components/IconSelectorRow';
import { ItemNameInputRow } from './components/ItemNameInputRow';
import { CategorySelectorRow } from './components/CategorySelectorRow';

export * from './types';

export function EditItemSheet({
    isOpen,
    onClose,
    itemId,
    initialTitle,
    initialCategoryId,
    initialReminder,
    lastDoneDate,
    onSave,
    onCategoryCreated,
}: EditItemSheetProps) {
    const { reloadItems, items } = useDataContext();
    const { categories, reload: reloadCategories } = useCategories();
    const isDarkMode = useDarkMode();
    const { isEntering, shouldRender } = useSheetAnimation(isOpen);

    const [isPickerOpen, setIsPickerOpen] = useState(false);
    const [isIconPickerOpen, setIsIconPickerOpen] = useState(false);

    const inputRef = useRef<HTMLInputElement>(null);
    const sheetRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);

    // Initialize form fields
    const initialization = useItemInitialization({
        isOpen,
        itemId,
        initialTitle,
        initialCategoryId,
        initialReminder,
        items,
        categories
    });

    // Form operations (save, delete, validation)
    const form = useEditItemForm({
        itemId,
        title: initialization.title,
        categoryId: initialization.categoryId,
        selectedIcon: initialization.selectedIcon,
        hasCustomIcon: initialization.hasCustomIcon,
        reminderEnabled: initialization.reminderEnabled,
        reminderInterval: initialization.reminderInterval,
        reminderUnit: initialization.reminderUnit,
        notifyTiming: initialization.notifyTiming,
        initialTitle,
        initialCategoryId,
        initialIcon: initialization.initialIcon,
        initialHasCustomIcon: initialization.initialHasCustomIcon,
        initialReminder,
        lastDoneDate,
        onSave,
        onClose,
        reloadItems
    });

    // Focus management
    useEffect(() => {
        if (isEntering && isOpen) {
            const timer = setTimeout(() => {
                inputRef.current?.focus();
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [isEntering, isOpen]);

    // Handle Escape key
    useEffect(() => {
        if (!isOpen) return;
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleEscape);
        return () => window.removeEventListener('keydown', handleEscape);
    }, [isOpen, onClose]);

    // Scroll to bottom when reminder is enabled
    useEffect(() => {
        if (initialization.reminderEnabled) {
            const timer = setTimeout(() => {
                contentRef.current?.scrollTo({
                    top: contentRef.current.scrollHeight,
                    behavior: 'smooth'
                });
            }, 150);
            return () => clearTimeout(timer);
        }
    }, [initialization.reminderEnabled]);

    // Reset state when modal closes
    useEffect(() => {
        if (!isOpen) {
            form.setShowDeleteConfirm(false);
            form.setIsMenuOpen(false);
        }
    }, [isOpen, form]);

    const selectedCategory = useMemo(() => {
        return categories.find(c => c.id === initialization.categoryId);
    }, [categories, initialization.categoryId]);

    if (!shouldRender) return null;

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-5"
            role="dialog"
            aria-modal="true"
        >
            {/* Placeholder styling for input */}
            <style>{`
                #edit-title::placeholder {
                    color: ${isDarkMode ? '#98989d' : '#6b7280'};
                }
            `}</style>
            <div
                className={clsx(
                    "fixed inset-0 transition-opacity",
                    isEntering ? "opacity-100" : "opacity-0"
                )}
                style={{
                    backgroundColor: 'var(--backdrop-color)',
                    backdropFilter: 'blur(var(--backdrop-blur))',
                    WebkitBackdropFilter: 'blur(var(--backdrop-blur))',
                    transitionDuration: 'var(--duration-normal)'
                }}
                onClick={onClose}
            />

            <div
                ref={sheetRef}
                className={clsx(
                    "relative w-full max-w-[500px] flex flex-col max-h-[90vh] modal-shadow",
                    "bg-white dark:bg-[var(--surface-elevated)]",
                    isEntering ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                )}
                style={{
                    borderRadius: 'var(--radius-2xl)',
                    transitionProperty: 'opacity, transform',
                    transitionDuration: 'var(--duration-normal)',
                    transitionTimingFunction: 'var(--easing-default)'
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-start justify-between px-5 pt-5 pb-0 shrink-0">
                    <h2 className="text-[22px] font-bold leading-tight mb-6" style={{ letterSpacing: '-0.3px', color: 'var(--text-primary)' }}>
                        Edit Item
                    </h2>
                    <div className="flex items-center gap-2">
                        <ThreeDotMenu
                            isOpen={form.isMenuOpen}
                            onToggle={() => form.setIsMenuOpen(!form.isMenuOpen)}
                            onDelete={form.handleMenuDelete}
                        />
                        <CloseButton onClick={onClose} />
                    </div>
                </div>

                {/* Scrollable Content */}
                <div
                    ref={contentRef}
                    className="flex-1 overflow-y-auto px-5"
                    style={{ scrollbarWidth: 'thin' }}
                >
                    <div className="pb-5">
                        {/* Icon Row */}
                        <IconSelectorRow
                            selectedIcon={initialization.selectedIcon}
                            selectedCategory={selectedCategory}
                            isDarkMode={isDarkMode}
                            onOpenIconPicker={() => setIsIconPickerOpen(true)}
                        />

                        {/* Item Name Input */}
                        <ItemNameInputRow
                            title={initialization.title}
                            isDarkMode={isDarkMode}
                            isInputFocused={initialization.isInputFocused}
                            inputRef={inputRef}
                            onTitleChange={initialization.setTitle}
                            onFocus={() => initialization.setIsInputFocused(true)}
                            onBlur={() => initialization.setIsInputFocused(false)}
                        />

                        {/* Category Row */}
                        <CategorySelectorRow
                            selectedCategory={selectedCategory}
                            isDarkMode={isDarkMode}
                            onOpenPicker={() => setIsPickerOpen(true)}
                        />

                        {/* Reminder Interval Section */}
                        <ReminderIntervalSection
                            enabled={initialization.reminderEnabled}
                            onEnabledChange={(enabled) => {
                                initialization.setReminderEnabled(enabled);
                                if (enabled) {
                                    initialization.setReminderInterval(30);
                                    initialization.setReminderUnit('days');
                                    initialization.setNotifyTiming('1-week');
                                }
                            }}
                            interval={initialization.reminderInterval}
                            onIntervalChange={initialization.setReminderInterval}
                            intervalUnit={initialization.reminderUnit}
                            onIntervalUnitChange={initialization.setReminderUnit}
                            notifyTiming={initialization.notifyTiming}
                            onNotifyTimingChange={initialization.setNotifyTiming}
                            disabled={form.reminderDisabled}
                            disabledReason={form.reminderDisabledReason}
                            nextDueText={form.nextDueInfo?.text}
                            nextDueStyle={form.nextDueInfo?.style}
                            hideNotifyOptions={true}
                        />

                        {/* Save Changes Button */}
                        <div className="mt-2">
                            <button
                                onClick={form.handleSubmit}
                                disabled={form.isSubmitting || !initialization.title.trim() || !initialization.categoryId || !form.isChanged}
                                className="w-full py-3.5 px-6 rounded-xl text-[15px] font-semibold border-none cursor-pointer transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed bg-[#007AFF] text-white hover:bg-[#0051D5] active:bg-[#004FC4]"
                            >
                                {form.isSubmitting ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            {form.showDeleteConfirm && (
                <DeleteConfirmationModal
                    itemTitle={initialTitle}
                    onCancel={() => form.setShowDeleteConfirm(false)}
                    onConfirm={form.handleDelete}
                />
            )}

            <CategoryPicker
                isOpen={isPickerOpen}
                onClose={() => setIsPickerOpen(false)}
                categories={categories}
                selectedId={initialization.categoryId}
                onSelect={(id) => {
                    initialization.setCategoryId(id);
                    // Auto-update icon only if user hasn't manually selected one
                    if (!initialization.hasCustomIcon) {
                        const category = categories.find(c => c.id === id);
                        if (category) {
                            const defaultIcon = category.icon || (CATEGORY_DEFAULT_ICONS[category.id.toLowerCase()] || CATEGORY_DEFAULT_ICONS[category.name.toLowerCase()] || 'ph:list-bullets-fill');
                            initialization.setSelectedIcon(defaultIcon);
                        }
                    }
                }}
                onCategoryCreated={async (newId) => {
                    await reloadCategories();
                    initialization.setCategoryId(newId);
                    onCategoryCreated?.();
                }}
            />

            {/* Icon Picker Modal */}
            <IconPickerModal
                isOpen={isIconPickerOpen}
                onClose={() => setIsIconPickerOpen(false)}
                selectedIcon={initialization.selectedIcon}
                onSelect={(icon) => {
                    initialization.setSelectedIcon(icon);
                    initialization.setHasCustomIcon(true);
                }}
            />
        </div>
    );
}

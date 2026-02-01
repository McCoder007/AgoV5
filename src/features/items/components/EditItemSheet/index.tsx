'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import clsx from 'clsx';
import { useCategories } from '@/hooks/useData';
import { useDataContext } from '@/contexts/DataContext';
import { useDarkMode } from '@/shared/hooks/useDarkMode';
import { useBottomSheetAnimation } from '@/shared/hooks/useBottomSheetAnimation';
import { useSmartCategory } from '@/hooks/useSmartCategory';
import { ThreeDotMenu } from '@/shared/components/feedback/ThreeDotMenu';
import { ReminderIntervalSection } from '@/features/items/components/ReminderIntervalSection';
import { IconPickerModal } from '@/features/categories/components/IconPickerModal';
import { CategorySelectModal } from '@/features/categories/components/CategorySelectModal';
import { recentCategoriesRepo } from '@/lib/storage/recentCategories';
import { EditItemSheetProps } from './types';
import { useItemInitialization } from './hooks/useItemInitialization';
import { useEditItemForm } from './hooks/useEditItemForm';
import { DeleteConfirmationModal } from './components/DeleteConfirmationModal';
import { ItemNameInput, CategorySelector } from '@/features/items/components/NewItemSheet/components';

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
  const { categories } = useCategories();
  const isDarkMode = useDarkMode();
  const { isAnimating, shouldRender } = useBottomSheetAnimation(isOpen);

  const initialization = useItemInitialization({
    isOpen,
    itemId,
    initialTitle,
    initialCategoryId,
    initialReminder,
    items,
    categories,
  });

  const smartCategory = useSmartCategory(initialization.title, categories);

  const [isCategoryPickerOpen, setIsCategoryPickerOpen] = useState(false);
  const [isIconPickerOpen, setIsIconPickerOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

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
    reloadItems,
  });

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === initialization.categoryId),
    [categories, initialization.categoryId],
  );

  // Sync smartCategory with initial category when sheet opens
  useEffect(() => {
    if (isOpen && selectedCategory) {
      smartCategory.selectCategory(selectedCategory);
    }
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps -- only on open

  useEffect(() => {
    if (isAnimating && isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 300);
      return () => clearTimeout(timer);
    }
  }, [isAnimating, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (initialization.reminderEnabled) {
      const timer = setTimeout(() => {
        contentRef.current?.scrollTo({ top: contentRef.current.scrollHeight, behavior: 'smooth' });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [initialization.reminderEnabled]);

  useEffect(() => {
    if (!isOpen) {
      form.setShowDeleteConfirm(false);
      form.setIsMenuOpen(false);
    }
  }, [isOpen, form]);

  const handleCancel = () => onClose();

  if (!shouldRender) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={clsx('fixed inset-0 transition-opacity', isAnimating ? 'opacity-100' : 'opacity-0')}
        style={{
          backgroundColor: 'var(--backdrop-color)',
          backdropFilter: 'blur(var(--backdrop-blur))',
          WebkitBackdropFilter: 'blur(var(--backdrop-blur))',
          transitionDuration: 'var(--duration-sheet)',
          transitionTimingFunction: 'var(--easing-sheet)',
        }}
        onClick={handleCancel}
      />

      <div
        ref={sheetRef}
        className={clsx(
          'relative w-full max-w-[500px] mx-auto flex flex-col max-h-[85vh] modal-shadow transition-transform',
          'bg-white dark:bg-[var(--surface-elevated)]',
          isAnimating ? 'translate-y-0' : 'translate-y-full',
        )}
        style={{
          borderTopLeftRadius: 'var(--radius-xl)',
          borderTopRightRadius: 'var(--radius-xl)',
          transitionDuration: 'var(--duration-sheet)',
          transitionTimingFunction: 'var(--easing-sheet)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle bar */}
        <div className="flex justify-center pt-3 pb-2 shrink-0">
          <div
            className="w-9 h-1.5 rounded-full"
            style={{
              background: isDarkMode ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)',
            }}
          />
        </div>

        {/* Header: Cancel | Edit Item | ThreeDotMenu + Save */}
        <div className="flex items-center justify-between px-4 pb-3 shrink-0">
          <button
            type="button"
            onClick={handleCancel}
            className="text-[17px] font-medium py-2 pr-4 text-[#007AFF] hover:opacity-80"
          >
            Cancel
          </button>
          <h2 className="text-[17px] font-semibold" style={{ color: 'var(--text-primary)' }}>
            Edit Item
          </h2>
          <div className="flex items-center gap-2">
            <ThreeDotMenu
              isOpen={form.isMenuOpen}
              onToggle={() => form.setIsMenuOpen(!form.isMenuOpen)}
              onDelete={form.handleMenuDelete}
            />
            <button
              type="button"
              onClick={form.handleSubmit}
              disabled={
                form.isSubmitting ||
                !initialization.title.trim() ||
                !initialization.categoryId ||
                !form.isChanged
              }
              className="text-[17px] font-semibold py-2 pl-4 text-[#007AFF] disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-80"
            >
              {form.isSubmitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div
          ref={contentRef}
          className="flex-1 overflow-y-auto overflow-x-hidden px-5 pb-8"
          style={{ scrollbarWidth: 'thin' }}
        >
          <div className="pb-5">
            <ItemNameInput
              title={initialization.title}
              onTitleChange={initialization.setTitle}
              categoryId={initialization.categoryId}
              selectedIcon={initialization.selectedIcon}
              selectedCategory={selectedCategory}
              smartCategory={smartCategory}
              categories={categories}
              isDarkMode={isDarkMode}
              onIconClick={() => setIsIconPickerOpen(true)}
              inputRef={inputRef}
            />

            {/* DETAILS section */}
            <div className="mb-5">
              <p
                className="text-[11px] font-semibold uppercase mb-2 text-[#999999] dark:text-[rgba(255,255,255,0.6)]"
                style={{ letterSpacing: '0.5px' }}
              >
                DETAILS
              </p>
              <div className="rounded-xl overflow-hidden bg-white dark:bg-transparent border border-[#e5e5e5] dark:border-transparent">
                <CategorySelector
                  selectedCategory={selectedCategory}
                  smartCategory={smartCategory}
                  isDarkMode={isDarkMode}
                  onClick={() => setIsCategoryPickerOpen(true)}
                />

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
                  hideSectionLabel={true}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {form.showDeleteConfirm && (
        <DeleteConfirmationModal
          itemTitle={initialTitle}
          onCancel={() => form.setShowDeleteConfirm(false)}
          onConfirm={form.handleDelete}
        />
      )}

      <CategorySelectModal
        isOpen={isCategoryPickerOpen}
        onClose={() => setIsCategoryPickerOpen(false)}
        categories={categories}
        selectedCategoryId={initialization.categoryId || null}
        onSelect={(category) => {
          initialization.setCategoryId(category.id);
          smartCategory.selectCategory(category);
          if (!initialization.hasCustomIcon) {
            initialization.setSelectedIcon(category.icon || 'ph:list-bullets-fill');
          }
          recentCategoriesRepo.trackUsage(category.id);
        }}
      />

      <IconPickerModal
        isOpen={isIconPickerOpen}
        onClose={() => setIsIconPickerOpen(false)}
        selectedIcon={initialization.selectedIcon}
        onSelect={(icon) => {
          initialization.setSelectedIcon(icon);
          initialization.setHasCustomIcon(true);
          smartCategory.selectIcon(icon);
        }}
      />
    </div>
  );
}

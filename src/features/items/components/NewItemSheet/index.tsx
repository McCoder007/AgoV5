'use client';

import { CategoryPicker } from '@/features/categories/components/CategoryPicker';
import { ReminderIntervalSection } from '@/features/items/components/ReminderIntervalSection';
import { IconPickerModal } from '@/features/categories/components/IconPickerModal';
import { CategorySelectModal } from '@/features/categories/components/CategorySelectModal';
import { NotesEntrySheet } from '@/features/attachments/components/NotesEntrySheet';
import { AttachmentsSheet } from '@/features/attachments/components/AttachmentsSheet';
import { useDataContext } from '@/contexts/DataContext';
import { recentCategoriesRepo } from '@/lib/storage/recentCategories';
import { LogEntry } from '@/lib/types';
import clsx from 'clsx';
import { useNewItemForm } from './useNewItemForm';
import {
  ItemNameInput,
  CategorySelector,
  LastDoneDatePicker,
  NotesAttachmentsSection,
} from './components';

interface NewItemSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newItemId: string, logEntry?: LogEntry) => void;
  onCategoryCreated?: () => void;
}

export function NewItemSheet({
  isOpen,
  onClose,
  onSave,
  onCategoryCreated,
}: NewItemSheetProps) {
  const { categories, reloadCategories } = useDataContext();

  const form = useNewItemForm({
    isOpen,
    onClose,
    onSave,
    categories,
  });

  if (!form.shouldRender) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={clsx(
          "fixed inset-0 transition-opacity",
          form.isAnimating ? "opacity-100" : "opacity-0"
        )}
        style={{
          backgroundColor: 'var(--backdrop-color)',
          backdropFilter: 'blur(var(--backdrop-blur))',
          WebkitBackdropFilter: 'blur(var(--backdrop-blur))',
          transitionDuration: 'var(--duration-sheet)',
          transitionTimingFunction: 'var(--easing-sheet)'
        }}
        onClick={form.handleCancel}
      />

      <div
        ref={form.sheetRef}
        className={clsx(
          "relative w-full max-w-[500px] mx-auto flex flex-col max-h-[85vh] modal-shadow transition-transform",
          "bg-white dark:bg-[var(--surface-elevated)]",
          form.isAnimating ? "translate-y-0" : "translate-y-full"
        )}
        style={{
          borderTopLeftRadius: 'var(--radius-xl)',
          borderTopRightRadius: 'var(--radius-xl)',
          transitionDuration: 'var(--duration-sheet)',
          transitionTimingFunction: 'var(--easing-sheet)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle bar */}
        <div className="flex justify-center pt-3 pb-2 shrink-0">
          <div
            className="w-9 h-1.5 rounded-full"
            style={{
              background: form.isDarkMode ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'
            }}
          />
        </div>

        {/* Header: Cancel | New Item | Create */}
        <div className="flex items-center justify-between px-4 pb-3 shrink-0">
          <button
            type="button"
            onClick={form.handleCancel}
            className="text-[17px] font-medium py-2 pr-4 text-[#007AFF] hover:opacity-80"
          >
            Cancel
          </button>
          <h2 className="text-[17px] font-semibold" style={{ color: 'var(--text-primary)' }}>
            New Item
          </h2>
          <button
            type="button"
            onClick={() => form.handleSubmit()}
            disabled={form.isSubmitting || !form.title.trim() || !!form.lastDoneError}
            className="text-[17px] font-semibold py-2 pl-4 text-[#007AFF] disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-80"
          >
            {form.isSubmitting ? 'Creating...' : 'Create'}
          </button>
        </div>

        {/* Scrollable Content */}
        <div
          ref={form.contentRef}
          className="flex-1 overflow-y-auto overflow-x-hidden px-5 pb-8"
          style={{ scrollbarWidth: 'thin' }}
        >
          <form onSubmit={form.handleSubmit} className="pb-5">
            {/* Item name */}
            <ItemNameInput
              title={form.title}
              onTitleChange={form.setTitle}
              categoryId={form.categoryId}
              selectedIcon={form.selectedIcon}
              selectedCategory={form.selectedCategory}
              smartCategory={form.smartCategory}
              categories={categories}
              isDarkMode={form.isDarkMode}
              onIconClick={() => form.setIsIconPickerOpen(true)}
              inputRef={form.inputRef}
            />

            {/* DETAILS section */}
            <div className="mb-5">
              <p className="text-[11px] font-semibold uppercase mb-2 text-[#999999] dark:text-[rgba(255,255,255,0.6)]" style={{ letterSpacing: '0.5px' }}>
                DETAILS
              </p>
              <div className="rounded-xl overflow-hidden bg-white dark:bg-[#2C2C2E] border border-[#e5e5e5] dark:border-transparent">
                {/* Category row */}
                <CategorySelector
                  selectedCategory={form.selectedCategory}
                  smartCategory={form.smartCategory}
                  isDarkMode={form.isDarkMode}
                  onClick={() => form.setIsCategoryPickerOpen(true)}
                />

                {/* Last Done row */}
                <LastDoneDatePicker
                  lastDoneInput={form.lastDoneInput}
                  onLastDoneInputChange={form.setLastDoneInput}
                  lastDoneError={form.lastDoneError}
                  onLastDoneErrorChange={() => {}}
                  onDateBlur={form.handleDateBlur}
                  onNativeDateChange={form.handleNativeDateChange}
                  lastDoneNativeValue={form.lastDoneNativeValue}
                  dateInputRef={form.dateInputRef}
                  nativeDateRef={form.nativeDateRef}
                />

                {/* Interval row - last in DETAILS card, no border-b */}
                <ReminderIntervalSection
                  enabled={form.reminderEnabled}
                  onEnabledChange={(enabled) => {
                    form.setReminderEnabled(enabled);
                    if (enabled) {
                      form.setReminderInterval(30);
                      form.setReminderUnit('days');
                      form.setNotifyTiming('1-week');
                    }
                  }}
                  interval={form.reminderInterval}
                  onIntervalChange={form.setReminderInterval}
                  intervalUnit={form.reminderUnit}
                  onIntervalUnitChange={form.setReminderUnit}
                  notifyTiming={form.notifyTiming}
                  onNotifyTimingChange={form.setNotifyTiming}
                  hideNotifyOptions={true}
                  hideSectionLabel={true}
                />
              </div>
            </div>

            {/* Notes & Attachments */}
            <NotesAttachmentsSection
              onNotesClick={() => form.setIsNotesModalOpen(true)}
              onAttachmentsClick={() => form.setIsAttachmentsModalOpen(true)}
              photosCount={form.pendingPhotos.length}
              filesCount={form.pendingFiles.length}
              noteText={form.noteText}
            />
          </form>
        </div>
      </div>

      {/* Hidden file input for AttachmentsSheet add flow */}
      <input
        ref={form.fileInputRef}
        type="file"
        multiple
        accept="image/*,application/pdf,.pdf,.doc,.docx,.txt"
        onChange={form.handleFileSelect}
        className="hidden"
      />

      {/* Notes-only full-screen */}
      <NotesEntrySheet
        isOpen={form.isNotesModalOpen}
        onClose={() => form.setIsNotesModalOpen(false)}
        initialText={form.noteText}
        onTextChange={form.setNoteText}
      />

      {/* Attachments full-screen */}
      <AttachmentsSheet
        isOpen={form.isAttachmentsModalOpen}
        onClose={() => form.setIsAttachmentsModalOpen(false)}
        photos={form.pendingPhotos}
        onRemovePhoto={form.handleRemovePhoto}
        onAddPhotosAndFiles={form.handleAddPhotosAndFiles}
        files={form.pendingFiles}
        onRemoveFile={form.handleRemoveFile}
      />

      {/* Legacy CategoryPicker (kept for backward compatibility) */}
      <CategoryPicker
        isOpen={form.isPickerOpen}
        onClose={() => form.setIsPickerOpen(false)}
        categories={categories}
        selectedId={form.categoryId}
        onSelect={(id) => {
          form.setCategoryId(id);
          const category = categories.find(c => c.id === id);
          if (category) {
            form.smartCategory.selectCategory(category);
            // Auto-update icon only if user hasn't manually selected one
            if (!form.hasCustomIcon) {
              form.setSelectedIcon(category.icon || 'ph:list-bullets-fill');
            }
          }
        }}
        onCategoryCreated={async (newId) => {
          // Track the new category as recent first so it appears in the grid
          recentCategoriesRepo.trackUsage(newId);
          // Set the category as selected
          form.setCategoryId(newId);
          // Reload categories to get the updated list
          await reloadCategories();
          // Close the picker after state updates complete
          form.setIsPickerOpen(false);
          // Call optional callback from Home
          onCategoryCreated?.();
        }}
      />

      {/* Icon Picker Modal */}
      <IconPickerModal
        isOpen={form.isIconPickerOpen}
        onClose={() => form.setIsIconPickerOpen(false)}
        selectedIcon={form.selectedIcon}
        onSelect={(icon) => {
          form.setSelectedIcon(icon);
          form.setHasCustomIcon(true);
          form.smartCategory.selectIcon(icon);
        }}
      />

      {/* Category Select Modal */}
      <CategorySelectModal
        isOpen={form.isCategoryPickerOpen}
        onClose={() => form.setIsCategoryPickerOpen(false)}
        categories={categories}
        selectedCategoryId={form.categoryId}
        onSelect={(category) => {
          form.setCategoryId(category.id);
          // Auto-update icon only if user hasn't manually selected one
          if (!form.hasCustomIcon) {
            form.setSelectedIcon(category.icon || 'ph:list-bullets-fill');
          }
          form.smartCategory.selectCategory(category);
          if (category.id) {
            recentCategoriesRepo.trackUsage(category.id);
          }
        }}
      />
    </div>
  );
}

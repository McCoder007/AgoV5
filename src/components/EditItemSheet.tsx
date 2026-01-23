'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { AlertTriangle, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CloseButton } from '@/components/CloseButton';
import { CategoryPicker } from '@/components/CategoryPicker';
import { ThreeDotMenu } from '@/components/ThreeDotMenu';
import { ReminderIntervalSection } from '@/components/ReminderIntervalSection';
import { itemsRepo } from '@/lib/storage/itemsRepo';
import { recentCategoriesRepo } from '@/lib/storage/recentCategories';
import { useCategories } from '@/hooks/useData';
import { getCategoryColors, getSquircleBackground, getSquircleIconColor } from '@/lib/colorUtils';
import { calculateNextDue, intervalToDays, formatNextDue } from '@/lib/dateUtils';
import { IntervalUnit, NotifyTiming, Reminder } from '@/lib/types';
import { useDataContext } from '@/contexts/DataContext';
import { IconRenderer } from '@/components/IconRenderer';
import { IconPickerModal } from '@/components/IconPickerModal';
import { CATEGORY_DEFAULT_ICONS } from '@/lib/categoryConstants';
import clsx from 'clsx';

interface EditItemSheetProps {
  isOpen: boolean;
  onClose: () => void;
  itemId: string;
  initialTitle: string;
  initialCategoryId: string;
  initialReminder?: Reminder | null;
  lastDoneDate?: string | null; // YYYY-MM-DD format
  onSave: () => void;
  onCategoryCreated?: () => void;
}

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
  const router = useRouter();
  const { reloadItems, items } = useDataContext();
  const { categories, reload: reloadCategories } = useCategories();
  const [title, setTitle] = useState(initialTitle);
  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [selectedIcon, setSelectedIcon] = useState<string>('ph:list-bullets-fill');
  const [hasCustomIcon, setHasCustomIcon] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isIconPickerOpen, setIsIconPickerOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Reminder state
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderInterval, setReminderInterval] = useState(30);
  const [reminderUnit, setReminderUnit] = useState<IntervalUnit>('days');
  const [notifyTiming, setNotifyTiming] = useState<NotifyTiming>('1-week');

  const inputRef = useRef<HTMLInputElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    let animationTimer: ReturnType<typeof setTimeout>;
    let closeTimer: ReturnType<typeof setTimeout>;

    if (isOpen) {
      setTitle(initialTitle);
      setCategoryId(initialCategoryId);
      setShowDeleteConfirm(false);
      setIsMenuOpen(false);
      setIsSubmitting(false); // Reset submitting state on open

      // Load item icon
      const item = items.find(i => i.id === itemId);
      if (item) {
        const category = categories.find(c => c.id === item.categoryId);
        const defaultIcon = category?.icon || (category ? (CATEGORY_DEFAULT_ICONS[category.id.toLowerCase()] || CATEGORY_DEFAULT_ICONS[category.name.toLowerCase()] || 'ph:list-bullets-fill') : 'ph:list-bullets-fill');
        setSelectedIcon(item.icon || defaultIcon);
        setHasCustomIcon(!!item.icon);
      } else {
        const category = categories.find(c => c.id === initialCategoryId);
        const defaultIcon = category?.icon || (category ? (CATEGORY_DEFAULT_ICONS[category.id.toLowerCase()] || CATEGORY_DEFAULT_ICONS[category.name.toLowerCase()] || 'ph:list-bullets-fill') : 'ph:list-bullets-fill');
        setSelectedIcon(defaultIcon);
        setHasCustomIcon(false);
      }

      // Initialize reminder state from props
      if (initialReminder?.enabled) {
        setReminderEnabled(true);
        setReminderInterval(initialReminder.interval);
        setReminderUnit(initialReminder.intervalUnit);
        setNotifyTiming(initialReminder.notifyTiming);
      } else {
        setReminderEnabled(false);
        setReminderInterval(30);
        setReminderUnit('days');
        setNotifyTiming('1-week');
      }

      setShouldRender(true);
      animationTimer = setTimeout(() => {
        setIsAnimating(true);
      }, 10);
    } else {
      setIsAnimating(false);
      closeTimer = setTimeout(() => {
        setShouldRender(false);
      }, 300);
    }

    return () => {
      clearTimeout(animationTimer);
      clearTimeout(closeTimer);
    };
    }, [isOpen, initialTitle, initialCategoryId, initialReminder, items, categories, itemId]);

  // Focus management
  useEffect(() => {
    if (isAnimating && isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isAnimating, isOpen]);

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

  // Check if anything changed
  const isReminderChanged = useMemo(() => {
    const wasEnabled = initialReminder?.enabled ?? false;
    if (wasEnabled !== reminderEnabled) return true;
    if (!reminderEnabled) return false;
    return (
      reminderInterval !== initialReminder?.interval ||
      reminderUnit !== initialReminder?.intervalUnit ||
      notifyTiming !== initialReminder?.notifyTiming
    );
  }, [initialReminder, reminderEnabled, reminderInterval, reminderUnit, notifyTiming]);

  const isChanged = title.trim() !== initialTitle || categoryId !== initialCategoryId || isReminderChanged;

  // Scroll to bottom when reminder is enabled
  useEffect(() => {
    if (reminderEnabled) {
      const timer = setTimeout(() => {
        contentRef.current?.scrollTo({
          top: contentRef.current.scrollHeight,
          behavior: 'smooth'
        });
      }, 150); // Start scrolling midway through the expansion animation
      return () => clearTimeout(timer);
    }
  }, [reminderEnabled]);

  // Calculate next due for display
  const nextDueInfo = useMemo(() => {
    if (!reminderEnabled || !lastDoneDate) return null;
    const nextDue = calculateNextDue(lastDoneDate, reminderInterval, reminderUnit);
    return formatNextDue(nextDue);
  }, [reminderEnabled, lastDoneDate, reminderInterval, reminderUnit]);

  // Get selected category for display
  const selectedCategory = useMemo(() => {
    return categories.find(c => c.id === categoryId);
  }, [categories, categoryId]);

  // Auto-update icon when category changes (only if no custom icon)
  useEffect(() => {
    if (selectedCategory && !hasCustomIcon) {
      const defaultIcon = selectedCategory.icon || (CATEGORY_DEFAULT_ICONS[selectedCategory.id.toLowerCase()] || CATEGORY_DEFAULT_ICONS[selectedCategory.name.toLowerCase()] || 'ph:list-bullets-fill');
      setSelectedIcon(defaultIcon);
    }
  }, [selectedCategory, hasCustomIcon]);


  if (!shouldRender) return null;

  const handleSubmit = async () => {
    if (!title.trim() || !categoryId) return;

    setIsSubmitting(true);
    try {
      // Build reminder data
      let reminderData: Reminder | null = null;
      if (reminderEnabled && lastDoneDate) {
        reminderData = {
          enabled: true,
          interval: reminderInterval,
          intervalUnit: reminderUnit,
          notifyTiming: notifyTiming,
          nextDue: calculateNextDue(lastDoneDate, reminderInterval, reminderUnit),
          lastNotified: initialReminder?.lastNotified || null,
        };
      }

      await itemsRepo.update(itemId, {
        title: title.trim(),
        categoryId,
        reminder: reminderData,
        icon: selectedIcon !== 'ph:list-bullets-fill' && hasCustomIcon ? selectedIcon : undefined,
      });
      if (categoryId) {
        recentCategoriesRepo.trackUsage(categoryId);
      }
      onSave();
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setIsSubmitting(true);
    try {
      await itemsRepo.delete(itemId);
      reloadItems();
      onClose();
      router.replace('/');
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMenuDelete = () => {
    setIsMenuOpen(false);
    setShowDeleteConfirm(true);
  };

  // Reminder is disabled if item has never been completed
  const reminderDisabled = !lastDoneDate;
  const reminderDisabledReason = 'Complete this item first to enable reminders';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-5"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={clsx(
          "fixed inset-0 transition-opacity",
          isAnimating ? "opacity-100" : "opacity-0"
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
          isAnimating ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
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
              isOpen={isMenuOpen}
              onToggle={() => setIsMenuOpen(!isMenuOpen)}
              onDelete={handleMenuDelete}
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
            {/* Row 1: Identity (Icon Trigger + Text Input) */}
            <div className="mb-5">
              <label htmlFor="edit-title" className="block text-[13px] font-medium uppercase mb-2" style={{ letterSpacing: '0.5px', color: 'var(--text-label)' }}>
                ITEM NAME
              </label>
              <div className="flex items-center gap-3">
                {/* Icon Trigger */}
                <button
                  type="button"
                  onClick={() => setIsIconPickerOpen(true)}
                  className="flex-shrink-0 relative"
                  aria-label="Change icon"
                >
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center transition-all hover:scale-105"
                    style={selectedCategory ? getSquircleBackground(selectedCategory.name, selectedCategory.color, isDarkMode) : { backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' }}
                  >
                    <IconRenderer
                      icon={selectedIcon}
                      className="text-2xl"
                      style={selectedCategory ? getSquircleIconColor(selectedCategory.name, selectedCategory.color, isDarkMode) : { color: isDarkMode ? '#9CA3AF' : '#4B5563' }}
                    />
                  </div>
                  {/* Pencil badge indicator */}
                  <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#007aff] flex items-center justify-center border-2 border-white dark:border-[#1c1c1e]">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                  </div>
                </button>
                {/* Text Input */}
                <input
                  ref={inputRef}
                  type="text"
                  id="edit-title"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="flex-1 px-4 py-3.5 text-[17px] outline-none transition-all duration-200"
                  style={{
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--surface-tertiary)',
                    color: 'var(--text-primary)',
                    border: '1px solid transparent',
                  }}
                  autoFocus
                />
              </div>
            </div>

            {/* Category Row */}
            <div className="mb-5">
              <label className="block text-[13px] font-medium uppercase mb-2" style={{ letterSpacing: '0.5px', color: 'var(--text-label)' }}>
                CATEGORY
              </label>
              <button
                type="button"
                onClick={() => setIsPickerOpen(true)}
                className="w-full flex items-center justify-between px-4 py-3.5 transition-all duration-200 cursor-pointer"
                style={{
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--surface-tertiary)',
                }}
              >
                <div className="flex items-center gap-3">
                  {selectedCategory ? (
                    <>
                      <div
                        className="rounded-full"
                        style={{
                          width: '8px',
                          height: '8px',
                          backgroundColor: getCategoryColors(selectedCategory.name, selectedCategory.color, isDarkMode).color,
                        }}
                      />
                      <span className="text-base" style={{ color: 'var(--text-primary)' }}>{selectedCategory.name}</span>
                    </>
                  ) : (
                    <span className="text-base" style={{ color: 'var(--text-secondary)' }}>Select category</span>
                  )}
                </div>
                <ChevronRight
                  size={20}
                  style={{
                    color: 'var(--text-tertiary)',
                  }}
                />
              </button>
            </div>

            {/* Reminder Interval Section */}
            <ReminderIntervalSection
              enabled={reminderEnabled}
              onEnabledChange={(enabled) => {
                setReminderEnabled(enabled);
                if (enabled) {
                  // Reset to defaults when enabling
                  setReminderInterval(30);
                  setReminderUnit('days');
                  setNotifyTiming('1-week');
                }
              }}
              interval={reminderInterval}
              onIntervalChange={setReminderInterval}
              intervalUnit={reminderUnit}
              onIntervalUnitChange={setReminderUnit}
              notifyTiming={notifyTiming}
              onNotifyTimingChange={setNotifyTiming}
              disabled={reminderDisabled}
              disabledReason={reminderDisabledReason}
              nextDueText={nextDueInfo?.text}
              nextDueStyle={nextDueInfo?.style}
              hideNotifyOptions={true}
            />

            {/* Save Changes Button */}
            <div className="mt-6">
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || !title.trim() || !categoryId || !isChanged}
                className="w-full py-4 px-4 rounded-2xl text-base font-semibold border-none cursor-pointer transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed bg-[#3b82f6] text-white hover:bg-[#2563eb] hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(59,130,246,0.4)]"
                style={{ boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)' }}
              >
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setShowDeleteConfirm(false)}
          />
          <div className="relative bg-white dark:bg-[#1e2530] rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden transform transition-all animate-in fade-in zoom-in duration-200 modal-shadow">
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle size={32} className="text-red-600 dark:text-red-500" />
              </div>
              <h3 className="text-xl font-bold text-[#1a1f2e] dark:text-white mb-2">
                Delete "{initialTitle}"?
              </h3>
              <p className="text-[#6b7280] dark:text-[#9ca3af]">
                This removes the item and its history. This action cannot be undone.
              </p>
            </div>
            <div className="flex border-t border-gray-100 dark:border-gray-800">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-6 py-5 text-[#6b7280] dark:text-[#9ca3af] font-bold hover:bg-[#f5f7fa] dark:hover:bg-[#2a3142] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-6 py-5 bg-red-600 dark:bg-red-500 text-white font-bold hover:bg-red-700 dark:hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <CategoryPicker
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        categories={categories}
        selectedId={categoryId}
        onSelect={(id) => {
          setCategoryId(id);
          // Auto-update icon only if user hasn't manually selected one
          if (!hasCustomIcon) {
            const category = categories.find(c => c.id === id);
            if (category) {
              const defaultIcon = category.icon || (CATEGORY_DEFAULT_ICONS[category.id.toLowerCase()] || CATEGORY_DEFAULT_ICONS[category.name.toLowerCase()] || 'ph:list-bullets-fill');
              setSelectedIcon(defaultIcon);
            }
          }
        }}
        onCategoryCreated={async (newId) => {
          await reloadCategories();
          setCategoryId(newId);
          onCategoryCreated?.();
        }}
      />

      {/* Icon Picker Modal */}
      <IconPickerModal
        isOpen={isIconPickerOpen}
        onClose={() => setIsIconPickerOpen(false)}
        selectedIcon={selectedIcon}
        onSelect={(icon) => {
          setSelectedIcon(icon);
          setHasCustomIcon(true);
        }}
      />
    </div>
  );
}

'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { X, Calendar as CalendarIcon, Check, Plus, ChevronRight, Mic, Image as ImageIcon } from 'lucide-react';
import { CategoryPicker } from '@/components/CategoryPicker';
import { ReminderIntervalSection } from '@/components/ReminderIntervalSection';
import { ExpandableSection } from '@/components/ExpandableSection';
import { VoiceNoteButton } from '@/components/VoiceNoteButton';
import { PhotosGrid, FilesList } from '@/components/attachments';
import { itemsRepo } from '@/lib/storage/itemsRepo';
import { logsRepo } from '@/lib/storage/logsRepo';
import { recentCategoriesRepo } from '@/lib/storage/recentCategories';
import { useCategories } from '@/hooks/useData';
import { format, parse, isValid, isFuture } from 'date-fns';
import { LogEntry, IntervalUnit, NotifyTiming, TaskFile } from '@/lib/types';
import { getCategoryColors } from '@/lib/colorUtils';
import { calculateNextDue } from '@/lib/dateUtils';
import { fileToBase64, compressImage } from '@/lib/imageUtils';
import clsx from 'clsx';

const DRAFT_STORAGE_KEY = 'ago-new-item-draft';

interface ItemDraft {
  title: string;
  categoryId: string;
}

const saveDraft = (draft: ItemDraft) => {
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch (e) {
    console.error('Failed to save draft:', e);
  }
};

const getDraft = (): ItemDraft | null => {
  if (typeof window === 'undefined') return null;
  try {
    const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (e) {
    console.error('Failed to load draft:', e);
    return null;
  }
};

const clearDraft = () => {
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear draft:', e);
  }
};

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
  const { categories, reload: reloadCategories } = useCategories();
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [lastDoneInput, setLastDoneInput] = useState('');
  const [lastDoneError, setLastDoneError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Reminder state
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderInterval, setReminderInterval] = useState(30);
  const [reminderUnit, setReminderUnit] = useState<IntervalUnit>('days');
  const [notifyTiming, setNotifyTiming] = useState<NotifyTiming>('1-week');

  // Expandable sections
  const [noteExpanded, setNoteExpanded] = useState(false);
  const [attachmentsExpanded, setAttachmentsExpanded] = useState(false);

  // Note content
  const [noteText, setNoteText] = useState('');

  // Attachments (store until save)
  const [pendingPhotos, setPendingPhotos] = useState<string[]>([]);
  const [pendingFiles, setPendingFiles] = useState<TaskFile[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Constants for file handling
  const MAX_PHOTOS = 6;
  const MAX_FILES = 3;
  const IMAGE_TYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/heif',
    'image/heic',
    'image/webp',
    'image/gif'
  ];

  const isImageFile = (file: File) => IMAGE_TYPES.includes(file.type);

  const inputRef = useRef<HTMLInputElement>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const nativeDateRef = useRef<HTMLInputElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCancel = () => {
    clearDraft();
    onClose();
  };

  const isFirstRender = useRef(true);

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

  // Scroll to bottom when note section is expanded
  useEffect(() => {
    if (noteExpanded) {
      const timer = setTimeout(() => {
        contentRef.current?.scrollTo({
          top: contentRef.current.scrollHeight,
          behavior: 'smooth'
        });
      }, 150); // Start scrolling midway through the expansion animation
      return () => clearTimeout(timer);
    }
  }, [noteExpanded]);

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

  // Handle opening/closing animations
  useEffect(() => {
    let animationTimer: ReturnType<typeof setTimeout>;
    let closeTimer: ReturnType<typeof setTimeout>;

    if (isOpen) {
      setShouldRender(true);
      setIsSubmitting(false); // Reset submitting state on open

      // Only load from draft when first opening
      if (isFirstRender.current) {
        const draft = getDraft();
        if (draft) {
          setTitle(draft.title);
          setCategoryId(draft.categoryId);
        } else {
          setTitle('');
          setCategoryId('');
        }
        isFirstRender.current = false;
      }

      // Set Last Done default to today
      setLastDoneInput(format(new Date(), 'MM/dd/yyyy'));
      setLastDoneError('');
      // Reset reminder state
      setReminderEnabled(false);
      setReminderInterval(30);
      setReminderUnit('days');
      setNotifyTiming('1-week');
      // Reset expandable sections
      setNoteExpanded(false);
      setAttachmentsExpanded(false);
      setNoteText('');
      setPendingPhotos([]);
      setPendingFiles([]);
      setErrorMessage(null);
      animationTimer = setTimeout(() => {
        setIsAnimating(true);
      }, 10);
    } else {
      setIsAnimating(false);
      isFirstRender.current = true; // Reset for next time
      closeTimer = setTimeout(() => {
        setShouldRender(false);
      }, 300);
    }

    return () => {
      clearTimeout(animationTimer);
      clearTimeout(closeTimer);
    };
  }, [isOpen]);

  // Save draft
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      if (title.trim() || categoryId) {
        saveDraft({ title, categoryId });
      } else {
        clearDraft();
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [title, categoryId, isOpen]);

  // Focus management
  useEffect(() => {
    if (isAnimating && isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isAnimating, isOpen]);

  // Keyboard and scroll management
  const scrollToDate = () => {
    setTimeout(() => {
      dateInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 300);
  };

  const validateDate = (val: string) => {
    if (!val) {
      setLastDoneError('');
      return true;
    }

    // Try mm/dd/yyyy
    const parsed = parse(val, 'MM/dd/yyyy', new Date());
    if (!isValid(parsed)) {
      setLastDoneError('Please use mm/dd/yyyy');
      return false;
    }

    if (isFuture(parsed)) {
      setLastDoneError('Date cannot be in the future');
      return false;
    }

    setLastDoneError('');
    return true;
  };

  const handleDateBlur = () => {
    validateDate(lastDoneInput);
  };

  const handleNativeDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value; // yyyy-mm-dd
    if (val) {
      const date = new Date(val + 'T00:00:00');
      setLastDoneInput(format(date, 'MM/dd/yyyy'));
      setLastDoneError('');
    }
  };

  const formattedDateForDisplay = useMemo(() => {
    if (!lastDoneInput) return '';
    const parsed = parse(lastDoneInput, 'MM/dd/yyyy', new Date());
    if (isValid(parsed)) {
      return format(parsed, 'MMM d, yyyy');
    }
    return '';
  }, [lastDoneInput]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!title.trim()) return;
    if (!validateDate(lastDoneInput)) return;

    setIsSubmitting(true);
    try {
      // Calculate reminder data if enabled
      let reminderData = null;
      if (reminderEnabled && lastDoneInput) {
        const parsed = parse(lastDoneInput, 'MM/dd/yyyy', new Date());
        const logDate = format(parsed, 'yyyy-MM-dd');
        reminderData = {
          enabled: true,
          interval: reminderInterval,
          intervalUnit: reminderUnit,
          notifyTiming: notifyTiming,
          nextDue: calculateNextDue(logDate, reminderInterval, reminderUnit),
          lastNotified: null,
        };
      }

      // Build notes data if there's any content
      const notesData = (noteText || pendingPhotos.length || pendingFiles.length) ? {
        text: noteText || undefined,
        photos: pendingPhotos.length ? pendingPhotos : undefined,
        files: pendingFiles.length ? pendingFiles : undefined,
      } : undefined;

      const newItem = await itemsRepo.create({
        title: title.trim(),
        categoryId: categoryId || '',
        reminder: reminderData,
        notes: notesData,
      });

      let logEntry: LogEntry | undefined;
      if (lastDoneInput) {
        const parsed = parse(lastDoneInput, 'MM/dd/yyyy', new Date());
        const logDate = format(parsed, 'yyyy-MM-dd');
        logEntry = await logsRepo.add(newItem.id, logDate);
      }

      if (categoryId) {
        recentCategoriesRepo.trackUsage(categoryId);
      }

      clearDraft();
      onSave(newItem.id, logEntry);
      onClose();
    } catch (error) {
      console.error('Failed to create item:', error);
    } finally {
      setIsSubmitting(false);
    }
  };


  // Get selected category for display
  const selectedCategory = useMemo(() => {
    return categories.find(c => c.id === categoryId);
  }, [categories, categoryId]);

  // Handle file selection
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) {
      e.target.value = '';
      return;
    }

    // Clear any previous error messages
    setErrorMessage(null);

    const photosToAdd: string[] = [];
    const filesToAdd: TaskFile[] = [];

    // Process each file
    for (const file of files) {
      // Validate file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        setErrorMessage(`${file.name} must be under 10MB`);
        setTimeout(() => setErrorMessage(null), 3000);
        continue;
      }

      if (isImageFile(file)) {
        // Handle as photo
        if (pendingPhotos.length + photosToAdd.length >= MAX_PHOTOS) {
          setErrorMessage(`Maximum ${MAX_PHOTOS} photos allowed`);
          setTimeout(() => setErrorMessage(null), 3000);
          continue;
        }

        try {
          // Convert to base64
          const base64 = await fileToBase64(file);

          // Compress image (800px max width, 70% quality)
          const compressed = await compressImage(base64, 800, 0.7);
          photosToAdd.push(compressed);
        } catch (error) {
          console.error('Error processing photo:', error);
          setErrorMessage(`Failed to add ${file.name}. Please try again.`);
          setTimeout(() => setErrorMessage(null), 3000);
        }
      } else {
        // Handle as file
        // Validate file type
        const allowedTypes = [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'text/plain'
        ];

        if (!allowedTypes.includes(file.type)) {
          setErrorMessage(`${file.name} is an unsupported file type.`);
          setTimeout(() => setErrorMessage(null), 3000);
          continue;
        }

        if (pendingFiles.length + filesToAdd.length >= MAX_FILES) {
          setErrorMessage(`Maximum ${MAX_FILES} files allowed`);
          setTimeout(() => setErrorMessage(null), 3000);
          continue;
        }

        try {
          // Convert to base64
          const base64 = await fileToBase64(file);

          // Create file object
          const taskFile: TaskFile = {
            id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            name: file.name,
            size: file.size,
            type: file.type,
            data: base64,
            uploadedAt: Date.now()
          };
          filesToAdd.push(taskFile);
        } catch (error) {
          console.error('Error processing file:', error);
          setErrorMessage(`Failed to add ${file.name}. Please try again.`);
          setTimeout(() => setErrorMessage(null), 3000);
        }
      }
    }

    // Update state with new photos and files
    if (photosToAdd.length > 0) {
      setPendingPhotos(prev => [...prev, ...photosToAdd]);
    }
    if (filesToAdd.length > 0) {
      setPendingFiles(prev => [...prev, ...filesToAdd]);
    }

    // Auto-expand the attachments section when files are added
    if (photosToAdd.length > 0 || filesToAdd.length > 0) {
      setAttachmentsExpanded(true);
    }

    // Reset input
    e.target.value = '';
  };

  // Handle removing a photo
  const handleRemovePhoto = (index: number) => {
    setPendingPhotos(prev => prev.filter((_, i) => i !== index));
  };

  // Handle removing a file
  const handleRemoveFile = (fileId: string) => {
    setPendingFiles(prev => prev.filter(f => f.id !== fileId));
  };

  // Handle clicking add button (triggers file input)
  const handleAddPhotosAndFiles = () => {
    fileInputRef.current?.click();
  };

  // Handle voice note transcription
  const handleVoiceTranscribed = (bullets: string) => {
    setNoteText(prev => {
      if (!prev.trim()) return bullets;
      return prev.trim() + '\n\n' + bullets;
    });
  };

  // Handle Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCancel();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!shouldRender) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-5"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={clsx(
          "fixed inset-0 transition-opacity duration-300",
          isAnimating ? "opacity-100" : "opacity-0"
        )}
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)', backdropFilter: 'blur(4px)' }}
        onClick={handleCancel}
      />

      <div
        ref={sheetRef}
        className={clsx(
          "relative w-full max-w-[500px] bg-white dark:bg-[#1e2530] rounded-[24px] flex flex-col transition-all duration-300 ease-out max-h-[90vh] modal-shadow",
          isAnimating ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-8 pt-8 pb-0 shrink-0">
          <h2 className="text-[28px] font-bold leading-tight text-[#1a1f2e] dark:text-white mb-8" style={{ letterSpacing: '-0.5px' }}>
            New item
          </h2>
          <button
            onClick={handleCancel}
            className="w-10 h-10 rounded-xl bg-[#f5f7fa] dark:bg-[#2a3142] text-[#6b7280] dark:text-[#9ca3af] flex items-center justify-center transition-all duration-200 hover:bg-[#e5e7eb] dark:hover:bg-[#3a4152] hover:rotate-90"
            aria-label="Close"
          >
            <span className="text-2xl leading-none" style={{ fontSize: '24px' }}>✕</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div
          ref={contentRef}
          className="flex-1 overflow-y-auto px-8"
          style={{ scrollbarWidth: 'thin' }}
        >
          <form onSubmit={handleSubmit} className="pb-8">
            {/* Item Name */}
            <div className="mb-6">
              <label htmlFor="title" className="block text-[13px] font-medium uppercase mb-3 text-[rgba(255,255,255,0.6)] dark:text-[rgba(255,255,255,0.6)]" style={{ letterSpacing: '0.5px' }}>
                ITEM NAME
              </label>
              <input
                ref={inputRef}
                type="text"
                id="title"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Water Plants, Oil Change, Dentist..."
                className="w-full px-4 py-3.5 text-base rounded-xl border-none text-white placeholder:opacity-50 placeholder:text-[rgba(255,255,255,0.5)] outline-none transition-all duration-200"
                style={{
                  backgroundColor: 'rgba(55, 65, 81, 0.4)',
                  boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.04)',
                }}
                autoFocus
              />
            </div>

            {/* Category Row */}
            <div className="mb-6">
              <label className="block text-[13px] font-medium uppercase mb-3 text-[rgba(255,255,255,0.6)] dark:text-[rgba(255,255,255,0.6)]" style={{ letterSpacing: '0.5px' }}>
                CATEGORY
              </label>
              <button
                type="button"
                onClick={() => setIsPickerOpen(true)}
                className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200 cursor-pointer"
                style={{
                  backgroundColor: 'rgba(55, 65, 81, 0.4)',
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
                      <span className="text-base text-white">{selectedCategory.name}</span>
                    </>
                  ) : (
                    <span className="text-base text-[rgba(255,255,255,0.5)]">Select category</span>
                  )}
                </div>
                <ChevronRight
                  size={20}
                  style={{
                    color: 'rgba(255, 255, 255, 0.4)',
                  }}
                />
              </button>
            </div>

            {/* Last Done Date */}
            <div className="mb-6">
              <label htmlFor="lastDone" className="block text-[13px] font-medium uppercase mb-3 text-[rgba(255,255,255,0.6)] dark:text-[rgba(255,255,255,0.6)]" style={{ letterSpacing: '0.5px' }}>
                LAST DONE
              </label>
              <div className="relative">
                <input
                  ref={dateInputRef}
                  type="text"
                  id="lastDone"
                  inputMode="numeric"
                  value={lastDoneInput}
                  onChange={e => {
                    setLastDoneInput(e.target.value);
                    if (lastDoneError) setLastDoneError('');
                  }}
                  onBlur={handleDateBlur}
                  onFocus={scrollToDate}
                  onClick={() => {
                    try {
                      (nativeDateRef.current as any)?.showPicker();
                    } catch (e) {
                      nativeDateRef.current?.focus();
                    }
                  }}
                  placeholder="mm/dd/yyyy"
                  className={clsx(
                    "w-full pl-4 pr-12 py-3.5 text-base rounded-xl border-none text-white placeholder:opacity-50 placeholder:text-[rgba(255,255,255,0.5)] outline-none transition-all duration-200",
                    lastDoneError
                      ? "focus:shadow-[0_4px_12px_rgba(239,68,68,0.15),inset_0_2px_4px_rgba(0,0,0,0.04)]"
                      : "focus:shadow-[0_4px_12px_rgba(59,130,246,0.15),inset_0_2px_4px_rgba(0,0,0,0.04)]"
                  )}
                  style={{
                    backgroundColor: 'rgba(55, 65, 81, 0.4)',
                    boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.04)',
                  }}
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        (nativeDateRef.current as any)?.showPicker();
                      } catch (e) {
                        nativeDateRef.current?.focus();
                      }
                    }}
                    className="w-5 h-5 flex items-center justify-center opacity-50"
                  >
                    <CalendarIcon size={20} className="text-[rgba(255,255,255,0.6)]" strokeWidth={2} />
                  </button>
                  <input
                    ref={nativeDateRef}
                    type="date"
                    className="absolute inset-0 opacity-0 cursor-pointer z-10 w-full h-full"
                    onChange={handleNativeDateChange}
                    max={format(new Date(), 'yyyy-MM-dd')}
                  />
                </div>
              </div>
              {lastDoneError && (
                <p className="text-sm font-medium text-red-500 mt-2">{lastDoneError}</p>
              )}
            </div>

            {/* Reminder Interval Section */}
            <div className="mb-6">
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
                hideNotifyOptions={true}
              />
            </div>

            {/* Add Note Section */}
            <ExpandableSection
              icon={<Plus size={20} />}
              label="Add Note"
              expanded={noteExpanded}
              onToggle={() => setNoteExpanded(!noteExpanded)}
            >
              <div>
                <textarea
                  value={noteText}
                  onChange={e => setNoteText(e.target.value)}
                  placeholder="Add details, observations, or reminders..."
                  className="w-full px-4 py-3 text-base rounded-xl border-none text-white placeholder:opacity-50 placeholder:text-[rgba(255,255,255,0.5)] outline-none transition-all duration-200 resize-y"
                  style={{
                    minHeight: '100px',
                    backgroundColor: 'rgba(55, 65, 81, 0.6)',
                  }}
                />
                <div className="mt-4 flex justify-center">
                  <VoiceNoteButton
                    onTranscribed={handleVoiceTranscribed}
                    onError={(msg) => console.error('Voice error:', msg)}
                    disabled={false}
                  />
                </div>
              </div>
            </ExpandableSection>

            {/* Add Photos & Files Section */}
            {/* Hidden file input - always present */}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,application/pdf,.pdf,.doc,.docx,.txt"
              onChange={handleFileSelect}
              className="hidden"
            />

            {/* When no attachments: show button that triggers file picker directly */}
            {pendingPhotos.length === 0 && pendingFiles.length === 0 ? (
              <div className="mb-6">
                <button
                  type="button"
                  onClick={handleAddPhotosAndFiles}
                  className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200 cursor-pointer"
                  style={{
                    backgroundColor: 'rgba(55, 65, 81, 0.4)',
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div style={{ color: '#3B82F6' }}>
                      <Plus size={20} />
                    </div>
                    <span
                      className="font-medium"
                      style={{
                        fontSize: '16px',
                        color: '#3B82F6',
                      }}
                    >
                      Add Photos & Files
                    </span>
                  </div>
                  <ChevronRight
                    size={20}
                    style={{
                      color: 'rgba(255, 255, 255, 0.4)',
                    }}
                  />
                </button>
              </div>
            ) : (
              /* When attachments exist: show expandable section */
              <ExpandableSection
                icon={<ImageIcon size={20} />}
                label={`Photos & Files (${pendingPhotos.length + pendingFiles.length})`}
                expanded={attachmentsExpanded}
                onToggle={() => setAttachmentsExpanded(!attachmentsExpanded)}
              >
                <div>
                  {/* Error Message */}
                  {errorMessage && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-red-500 dark:text-red-400">
                        {errorMessage}
                      </p>
                    </div>
                  )}

                  {/* Photos Grid */}
                  <PhotosGrid
                    photos={pendingPhotos}
                    onRemove={handleRemovePhoto}
                    onAdd={handleAddPhotosAndFiles}
                    maxPhotos={MAX_PHOTOS}
                    showLabel={false}
                  />

                  {/* Files List */}
                  <FilesList
                    files={pendingFiles}
                    onRemove={handleRemoveFile}
                    onAdd={handleAddPhotosAndFiles}
                    maxFiles={MAX_FILES}
                    showLabel={false}
                  />
                </div>
              </ExpandableSection>
            )}
          </form>
        </div>

        {/* Action Buttons */}
        <div className="px-8 pb-8 pt-0 shrink-0">
          <div className="flex gap-3">
            <button
              onClick={handleCancel}
              className="flex-1 py-4 px-4 rounded-2xl text-base font-semibold border-none cursor-pointer transition-all duration-200 bg-transparent text-[#6b7280] dark:text-[#9ca3af] hover:bg-[rgba(107,114,128,0.1)]"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !title.trim() || !!lastDoneError}
              className="flex-1 py-4 px-4 rounded-2xl text-base font-semibold border-none cursor-pointer transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed bg-[#3b82f6] text-white hover:bg-[#2563eb] hover:-translate-y-0.5"
              style={{ boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)' }}
            >
              {isSubmitting ? 'Creating...' : 'Create item'}
            </button>
          </div>
        </div>
      </div>

      <CategoryPicker
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        categories={categories}
        selectedId={categoryId}
        onSelect={setCategoryId}
        onCategoryCreated={async (newId) => {
          // Track the new category as recent first so it appears in the grid
          recentCategoriesRepo.trackUsage(newId);
          // Set the category as selected
          setCategoryId(newId);
          // Reload categories to get the updated list
          await reloadCategories();
          // Close the picker after state updates complete
          setIsPickerOpen(false);
          // Call optional callback from Home
          onCategoryCreated?.();
        }}
      />
    </div>
  );
}

'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar as CalendarIcon, ChevronRight, ChevronDown } from 'lucide-react';
import { CloseButton } from '@/components/CloseButton';
import { ToggleSwitch } from '@/components/ToggleSwitch';
import { CategoryPicker } from '@/components/CategoryPicker';
import { ReminderIntervalSection } from '@/components/ReminderIntervalSection';
import { IconRenderer } from '@/components/IconRenderer';
import { getSquircleBackground, getSquircleIconColor } from '@/lib/colorUtils';
import { IconPickerModal } from '@/components/IconPickerModal';
import { CategorySelectModal } from '@/components/CategorySelectModal';
import { useSmartCategory } from '@/hooks/useSmartCategory';
import { itemsRepo } from '@/lib/storage/itemsRepo';
import { logsRepo } from '@/lib/storage/logsRepo';
import { recentCategoriesRepo } from '@/lib/storage/recentCategories';
import { useDataContext } from '@/contexts/DataContext';
import { format, parse, isValid, isFuture } from 'date-fns';
import { LogEntry, IntervalUnit, NotifyTiming, TaskFile } from '@/lib/types';
import { calculateNextDue } from '@/lib/dateUtils';
import { fileToBase64, compressImage } from '@/lib/imageUtils';
import clsx from 'clsx';

const DRAFT_STORAGE_KEY = 'ago-new-item-draft';

interface ItemDraft {
  title: string;
  categoryId: string;
  noteText?: string;
  pendingPhotos?: string[];
  pendingFiles?: TaskFile[];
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
  const router = useRouter();
  const { categories, reloadCategories } = useDataContext();
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<string>('ph:list-bullets-fill');
  const [hasCustomIcon, setHasCustomIcon] = useState(false);
  const [lastDoneInput, setLastDoneInput] = useState('');
  const [lastDoneError, setLastDoneError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isIconPickerOpen, setIsIconPickerOpen] = useState(false);
  const [isCategoryPickerOpen, setIsCategoryPickerOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Smart category hook
  const smartCategory = useSmartCategory(title, categories);

  // Reminder state
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderInterval, setReminderInterval] = useState(30);
  const [reminderUnit, setReminderUnit] = useState<IntervalUnit>('days');
  const [notifyTiming, setNotifyTiming] = useState<NotifyTiming>('1-week');

  // Note content
  const [noteText, setNoteText] = useState('');

  // Attachments (store until save)
  const [pendingPhotos, setPendingPhotos] = useState<string[]>([]);
  const [pendingFiles, setPendingFiles] = useState<TaskFile[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);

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
  const lastSyncedDraftRef = useRef<string>('');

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
          setTitle(draft.title || '');
          setCategoryId(draft.categoryId || '');
          setNoteText(draft.noteText || '');
          setPendingPhotos(draft.pendingPhotos || []);
          setPendingFiles(draft.pendingFiles || []);
          if (draft.categoryId) {
            const category = categories.find(c => c.id === draft.categoryId);
            if (category) {
              setSelectedIcon(category.icon || 'ph:list-bullets-fill');
            }
          }
        } else {
          setTitle('');
          setCategoryId('');
          setSelectedIcon('ph:list-bullets-fill');
          setNoteText('');
          setPendingPhotos([]);
          setPendingFiles([]);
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
      setErrorMessage(null);
      setSelectedIcon('ph:list-bullets-fill');
      setHasCustomIcon(false);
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

  // Sync smart category with form state
  useEffect(() => {
    if (smartCategory.selectedCategory) {
      setCategoryId(smartCategory.selectedCategory.id);
      // Only auto-update icon if user hasn't manually selected one
      if (!hasCustomIcon) {
        setSelectedIcon(smartCategory.selectedIcon);
      }
    } else if (!title.trim()) {
      // Reset when title is cleared
      setCategoryId('');
      setSelectedIcon('ph:list-bullets-fill');
      setHasCustomIcon(false);
    }
  }, [smartCategory.selectedCategory, smartCategory.selectedIcon, title, hasCustomIcon]);

  // Save draft
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      if (title.trim() || categoryId || noteText.trim() || pendingPhotos.length > 0 || pendingFiles.length > 0) {
        saveDraft({ 
          title, 
          categoryId,
          noteText: noteText || undefined,
          pendingPhotos: pendingPhotos.length > 0 ? pendingPhotos : undefined,
          pendingFiles: pendingFiles.length > 0 ? pendingFiles : undefined,
        });
      } else {
        clearDraft();
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [title, categoryId, noteText, pendingPhotos, pendingFiles, isOpen]);

  // Sync noteText with draft when modal is open (for when returning from notes page)
  useEffect(() => {
    if (!isOpen) return;
    
    // Check draft and sync noteText if it has changed
    const syncDraft = () => {
      const draft = getDraft();
      if (draft) {
        const draftNoteText = draft.noteText || '';
        // Only update if draft has different text than what we last synced
        // This prevents overwriting user input in the modal
        if (draftNoteText !== lastSyncedDraftRef.current && draftNoteText !== noteText) {
          setNoteText(draftNoteText);
          lastSyncedDraftRef.current = draftNoteText;
        }
      }
    };
    
    // Sync on window focus (user returns from notes page)
    const handleFocus = () => {
      syncDraft();
    };
    
    // Sync immediately when modal opens
    syncDraft();
    window.addEventListener('focus', handleFocus);
    
    // Also sync periodically to catch any draft updates (when user is on notes page)
    const intervalId = setInterval(syncDraft, 1000);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
      clearInterval(intervalId);
    };
  }, [isOpen, noteText]); // Include noteText to check against current state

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
        icon: selectedIcon !== 'ph:list-bullets-fill' && hasCustomIcon ? selectedIcon : undefined,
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

  // Handle voice recording errors (silence detection, etc.)
  const handleVoiceError = (message: string) => {
    if (message.includes('speech') || message.includes('detected')) {
      setVoiceError('No speech detected');
      setTimeout(() => setVoiceError(null), 3000);
    }
  };

  // Helper function to get note preview text
  const getNotePreview = (text: string): string => {
    if (!text) return '';
    const cleaned = text.replace(/\n/g, ' ').trim();
    if (cleaned.length <= 50) return cleaned;
    return cleaned.substring(0, 50).trim() + '...';
  };

  // Helper function to format interval display
  const getIntervalDisplay = (): string => {
    if (!reminderEnabled) return 'Not set';
    return `${reminderInterval} ${reminderUnit}`;
  };

  // Check if there are attachments
  const hasAttachments = pendingPhotos.length > 0 || pendingFiles.length > 0;
  const attachmentCount = pendingPhotos.length + pendingFiles.length;
  const hasText = !!noteText.trim();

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
          "fixed inset-0 transition-opacity",
          isAnimating ? "opacity-100" : "opacity-0"
        )}
        style={{
          backgroundColor: 'var(--backdrop-color)',
          backdropFilter: 'blur(var(--backdrop-blur))',
          WebkitBackdropFilter: 'blur(var(--backdrop-blur))',
          transitionDuration: 'var(--duration-normal)'
        }}
        onClick={handleCancel}
      />

      <div
        ref={sheetRef}
        className={clsx(
          "relative w-full max-w-[500px] flex flex-col max-h-[90vh] modal-shadow overflow-hidden",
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
        {/* Navigation Bar */}
        <div 
          className="flex items-center justify-between shrink-0 relative"
          style={{
            height: '56px',
            paddingLeft: '16px',
            paddingRight: '16px',
            backgroundColor: isDarkMode ? 'var(--surface-secondary)' : '#F9F9F9',
            borderBottom: `1px solid var(--text-tertiary)`
          }}
        >
          <button
            onClick={handleCancel}
            className="text-[var(--color-primary)] font-normal min-w-[44px] min-h-[44px] flex items-center justify-center"
            style={{ fontSize: '17px' }}
          >
            Cancel
          </button>
          <h1 
            className="absolute left-1/2 -translate-x-1/2 text-[var(--text-primary)]"
            style={{
              fontSize: '17px',
              fontWeight: 600
            }}
          >
            New Item
          </h1>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || !title.trim() || !!lastDoneError}
            className="text-[var(--color-primary)] font-semibold disabled:opacity-50 disabled:cursor-not-allowed min-w-[44px] min-h-[44px] flex items-center justify-center"
            style={{ fontSize: '17px', fontWeight: 600 }}
          >
            {isSubmitting ? 'Creating...' : 'Create'}
          </button>
        </div>

        {/* Scrollable Content */}
        <div
          ref={contentRef}
          className="flex-1 overflow-y-auto overflow-x-hidden"
          style={{ 
            scrollbarWidth: 'thin',
            backgroundColor: isDarkMode ? 'var(--surface-secondary)' : 'var(--surface-primary)',
            padding: '20px'
          }}
        >
          <form onSubmit={handleSubmit} className="pb-5">
            {/* Section 1: Identity (Name Input) */}
            <div 
              className="mb-6 rounded-[10px] overflow-hidden"
              style={{
                backgroundColor: isDarkMode ? '#2C2C2E' : '#F2F2F7',
                padding: '12px 16px'
              }}
            >
              <div className="flex items-center gap-3">
                {/* Icon Display - 3 states: placeholder (no category), selected (category set), editing (picker open) */}
                {(() => {
                  const canEditIcon = !!categoryId || !!smartCategory.selectedCategory;
                  const selectedCat = categories.find(c => c.id === categoryId) || smartCategory.selectedCategory;
                  
                  if (canEditIcon && selectedCat) {
                    // State 2 & 3: Category selected - interactive icon with pencil overlay
                    return (
                      <button
                        type="button"
                        onClick={() => setIsIconPickerOpen(true)}
                        className="flex-shrink-0 relative min-w-[40px] min-h-[40px] flex items-center justify-center"
                        aria-label={`${selectedCat.name} icon. Tap to customize`}
                      >
                        <div
                          className="w-10 h-10 rounded-[8px] flex items-center justify-center transition-all hover:scale-105"
                          style={getSquircleBackground(selectedCat.name, selectedCat.color, isDarkMode)}
                        >
                          <IconRenderer
                            icon={selectedIcon}
                            className="text-2xl"
                            style={getSquircleIconColor(selectedCat.name, selectedCat.color, isDarkMode)}
                          />
                        </div>
                        {/* Pencil overlay - bottom-right */}
                        <div className={clsx(
                          "absolute -bottom-0.5 -right-0.5 w-[18px] h-[18px] rounded-full flex items-center justify-center",
                          "bg-white dark:bg-[#1F2937]",
                          "border border-white dark:border-[#374151]",
                          "shadow-sm"
                        )} aria-hidden="true">
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500 dark:text-gray-400">
                            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                            <path d="m15 5 4 4" />
                          </svg>
                        </div>
                      </button>
                    );
                  } else {
                    // State 1: No category - placeholder icon, not interactive
                    return (
                      <div 
                        className="flex-shrink-0"
                        aria-label="Icon will be assigned after selecting category"
                        role="img"
                      >
                        <div
                          className="w-10 h-10 rounded-[8px] flex items-center justify-center"
                          style={{ 
                            backgroundColor: isDarkMode ? '#48484A' : '#E5E5EA'
                          }}
                        >
                          <IconRenderer
                            icon="lucide:list"
                            className="text-xl"
                            style={{ color: 'var(--text-tertiary)' }}
                          />
                        </div>
                      </div>
                    );
                  }
                })()}
                {/* Text Input */}
                <input
                  ref={inputRef}
                  type="text"
                  id="title"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Water Plants, Oil Change, Dentist"
                  className="flex-1 outline-none bg-transparent text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)]"
                  style={{ fontSize: '17px', padding: 0 }}
                  autoFocus
                />
              </div>
            </div>

            {/* Section Label: DETAILS */}
            <div 
              className="mb-2"
              style={{ padding: '0 4px' }}
            >
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: isDarkMode ? '#98989D' : '#8E8E93',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                DETAILS
              </span>
            </div>

            {/* Section 2: Attributes (Category, Last Done, Interval) */}
            <div 
              className="mb-5 rounded-[10px] overflow-hidden"
              style={{
                backgroundColor: isDarkMode ? '#2C2C2E' : '#F2F2F7'
              }}
            >
              {/* Category Row */}
              <button
                type="button"
                onClick={() => setIsCategoryPickerOpen(true)}
                className={clsx(
                  "w-full flex items-center justify-between transition-colors duration-200",
                  "hover:bg-[rgba(0,0,0,0.02)] dark:hover:bg-[rgba(255,255,255,0.05)]",
                  smartCategory.shouldAnimate && "animate-glow"
                )}
                style={{ 
                  minHeight: '44px',
                  padding: '12px 16px'
                }}
              >
                <span className="text-[15px] text-[var(--text-primary)]">Category</span>
                <div className="flex items-center gap-2">
                  {smartCategory.selectedCategory && (
                    <IconRenderer
                      icon={smartCategory.selectedIcon}
                      className="w-5 h-5"
                      style={getSquircleIconColor(smartCategory.selectedCategory.name, smartCategory.selectedCategory.color, isDarkMode)}
                    />
                  )}
                  <span className={clsx(
                    "text-[15px]",
                    smartCategory.selectedCategory 
                      ? "text-[var(--text-secondary)]" 
                      : "text-[var(--text-placeholder)]"
                  )}>
                    {smartCategory.selectedCategory?.name || 'Select category'}
                  </span>
                  <ChevronRight size={18} className="text-[var(--text-tertiary)]" />
                </div>
              </button>

              {/* Last Done Row */}
              <div 
                className="relative"
                style={{
                  borderTop: `0.5px solid ${isDarkMode ? 'rgba(84, 84, 88, 0.48)' : 'rgba(60, 60, 67, 0.12)'}`
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    try {
                      (nativeDateRef.current as any)?.showPicker();
                    } catch (e) {
                      nativeDateRef.current?.focus();
                    }
                  }}
                  className={clsx(
                    "w-full flex items-center justify-between transition-colors duration-200",
                    "hover:bg-[rgba(0,0,0,0.02)] dark:hover:bg-[rgba(255,255,255,0.05)]"
                  )}
                  style={{ 
                    minHeight: '44px',
                    padding: '12px 16px'
                  }}
                >
                  <span className="text-[15px] text-[var(--text-primary)]">Last Done</span>
                  <div className="flex items-center gap-2">
                    <span className={clsx(
                      "text-[15px]",
                      formattedDateForDisplay 
                        ? "text-[var(--text-secondary)]" 
                        : "text-[var(--text-placeholder)]"
                    )}>
                      {formattedDateForDisplay || 'Today'}
                    </span>
                    <CalendarIcon size={18} className="text-[var(--text-tertiary)]" strokeWidth={2} />
                  </div>
                </button>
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
                  className="absolute inset-0 opacity-0 cursor-pointer z-10 w-full h-full"
                />
                <input
                  ref={nativeDateRef}
                  type="date"
                  className="absolute inset-0 opacity-0 cursor-pointer z-10 w-full h-full"
                  onChange={handleNativeDateChange}
                  max={format(new Date(), 'yyyy-MM-dd')}
                />
              </div>
              {lastDoneError && (
                <div style={{ padding: '0 16px 8px 16px' }}>
                  <p className="text-sm font-medium text-red-500">{lastDoneError}</p>
                </div>
              )}

              {/* Interval Row */}
              <div
                className={clsx(
                  "w-full flex items-center justify-between transition-colors duration-200",
                  "hover:bg-[rgba(0,0,0,0.02)] dark:hover:bg-[rgba(255,255,255,0.05)]"
                )}
                style={{ 
                  minHeight: '44px',
                  padding: '12px 16px',
                  borderTop: `0.5px solid ${isDarkMode ? 'rgba(84, 84, 88, 0.48)' : 'rgba(60, 60, 67, 0.12)'}`
                }}
              >
                <span className="text-[15px] text-[var(--text-primary)]">Interval</span>
                <div className="flex items-center gap-3">
                  {reminderEnabled && (
                    <span className="text-[15px] text-[var(--text-secondary)]">
                      {getIntervalDisplay()}
                    </span>
                  )}
                  <ToggleSwitch
                    enabled={reminderEnabled}
                    onToggle={() => {
                      setReminderEnabled(!reminderEnabled);
                      if (!reminderEnabled) {
                        setReminderInterval(30);
                        setReminderUnit('days');
                        setNotifyTiming('1-week');
                      }
                    }}
                    ariaLabel="Set an interval"
                  />
                </div>
              </div>

              {/* Expanded Interval Options (when enabled) */}
              {reminderEnabled && (
                <div 
                  style={{ 
                    padding: '12px 16px',
                    borderTop: `0.5px solid ${isDarkMode ? 'rgba(84, 84, 88, 0.48)' : 'rgba(60, 60, 67, 0.12)'}`
                  }}
                >
                  <div className="flex gap-2 items-center">
                    {/* Number Input */}
                    <input
                      type="number"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      min="1"
                      value={reminderInterval}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        if (!isNaN(val) && val > 0) {
                          setReminderInterval(val);
                        }
                      }}
                      className="text-center text-base font-semibold text-[var(--text-primary)] border outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:ring-opacity-50 transition-shadow duration-200 rounded-[8px]"
                      style={{ 
                        width: '70px',
                        padding: '8px 12px',
                        backgroundColor: isDarkMode ? '#1C1C1E' : '#FFFFFF',
                        borderColor: isDarkMode ? '#48484A' : '#D1D1D6',
                        borderWidth: '1px'
                      }}
                    />
                    {/* Unit Dropdown */}
                    <div className="relative flex-1">
                      <select
                        value={reminderUnit}
                        onChange={(e) => setReminderUnit(e.target.value as IntervalUnit)}
                        className="w-full appearance-none text-base text-[var(--text-primary)] border outline-none cursor-pointer focus:ring-2 focus:ring-[var(--color-primary)] focus:ring-opacity-50 transition-shadow duration-200 rounded-[8px]"
                        style={{ 
                          padding: '8px 12px',
                          paddingRight: '36px',
                          backgroundColor: isDarkMode ? '#1C1C1E' : '#FFFFFF',
                          borderColor: isDarkMode ? '#48484A' : '#D1D1D6',
                          borderWidth: '1px'
                        }}
                      >
                        <option value="days">days</option>
                        <option value="weeks">weeks</option>
                        <option value="months">months</option>
                        <option value="years">years</option>
                      </select>
                      <ChevronDown 
                        size={16} 
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] pointer-events-none" 
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Hidden file input - always present */}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,application/pdf,.pdf,.doc,.docx,.txt"
              onChange={handleFileSelect}
              className="hidden"
            />

            {/* Notes Row */}
            <button
              type="button"
              onClick={() => {
                // Save current state to draft before navigating
                saveDraft({
                  title,
                  categoryId,
                  noteText: noteText || undefined,
                  pendingPhotos: pendingPhotos.length > 0 ? pendingPhotos : undefined,
                  pendingFiles: pendingFiles.length > 0 ? pendingFiles : undefined,
                });
                router.push('/new-item/notes');
              }}
              className={clsx(
                "w-full flex items-center justify-between rounded-[10px] transition-colors duration-200 mb-3",
                "hover:bg-[rgba(0,0,0,0.02)] dark:hover:bg-[rgba(255,255,255,0.05)]"
              )}
              style={{ 
                minHeight: '44px',
                padding: '12px 16px',
                backgroundColor: isDarkMode ? '#2C2C2E' : '#F2F2F7'
              }}
              aria-label={hasText ? 'Edit notes' : 'Add note'}
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                {/* Icon */}
                {hasText ? (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="flex-shrink-0 text-black dark:text-white"
                    style={{ opacity: 0.6 }}
                  >
                    <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                ) : (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="var(--color-primary)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="flex-shrink-0"
                  >
                    <path d="M12 4v16m8-8H4" />
                  </svg>
                )}

                {/* Label and Preview */}
                <div className="flex-1 min-w-0 text-left">
                  <span className="text-[15px] text-[var(--text-primary)]">Notes</span>
                  {hasText && (
                    <div
                      className="text-[13px] text-[var(--text-secondary)] mt-0.5"
                      style={{
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      {getNotePreview(noteText)}
                    </div>
                  )}
                </div>
              </div>

              {/* Chevron */}
              <ChevronRight
                size={18}
                className="flex-shrink-0 ml-3 text-[var(--text-tertiary)]"
              />
            </button>

            {/* Photos & Files Row */}
            <button
              type="button"
              onClick={() => {
                // Save current state to draft before navigating
                saveDraft({
                  title,
                  categoryId,
                  noteText: noteText || undefined,
                  pendingPhotos: pendingPhotos.length > 0 ? pendingPhotos : undefined,
                  pendingFiles: pendingFiles.length > 0 ? pendingFiles : undefined,
                });
                router.push('/new-item/attachments');
              }}
              className={clsx(
                "w-full flex items-center justify-between rounded-[10px] transition-colors duration-200 mb-5",
                "hover:bg-[rgba(0,0,0,0.02)] dark:hover:bg-[rgba(255,255,255,0.05)]"
              )}
              style={{ 
                minHeight: '44px',
                padding: '12px 16px',
                backgroundColor: isDarkMode ? '#2C2C2E' : '#F2F2F7'
              }}
              aria-label={hasAttachments ? 'View photos and files' : 'Add photos and files'}
            >
              <span className="text-[15px] text-[var(--text-primary)]">Photos & Files</span>
              <div className="flex items-center gap-2">
                {hasAttachments && (
                  <span
                    className="text-[13px] font-semibold text-[var(--text-secondary)] bg-[rgba(142,142,147,0.2)] px-2 py-0.5 rounded-[10px]"
                  >
                    {attachmentCount}
                  </span>
                )}
                <ChevronRight
                  size={18}
                  className="text-[var(--text-tertiary)]"
                />
              </div>
            </button>
          </form>
        </div>
      </div>

      {/* Legacy CategoryPicker (kept for backward compatibility) */}
      <CategoryPicker
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        categories={categories}
        selectedId={categoryId}
        onSelect={(id) => {
          setCategoryId(id);
          const category = categories.find(c => c.id === id);
          if (category) {
            smartCategory.selectCategory(category);
            // Auto-update icon only if user hasn't manually selected one
            if (!hasCustomIcon) {
              setSelectedIcon(category.icon || 'ph:list-bullets-fill');
            }
          }
        }}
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

      {/* Icon Picker Modal */}
      <IconPickerModal
        isOpen={isIconPickerOpen}
        onClose={() => setIsIconPickerOpen(false)}
        selectedIcon={selectedIcon}
        onSelect={(icon) => {
          setSelectedIcon(icon);
          setHasCustomIcon(true);
          smartCategory.selectIcon(icon);
        }}
      />

      {/* Category Select Modal */}
      <CategorySelectModal
        isOpen={isCategoryPickerOpen}
        onClose={() => setIsCategoryPickerOpen(false)}
        categories={categories}
        selectedCategoryId={categoryId}
        onSelect={(category) => {
          setCategoryId(category.id);
          // Auto-update icon only if user hasn't manually selected one
          if (!hasCustomIcon) {
            setSelectedIcon(category.icon || 'ph:list-bullets-fill');
          }
          smartCategory.selectCategory(category);
          if (category.id) {
            recentCategoriesRepo.trackUsage(category.id);
          }
        }}
      />
    </div>
  );
}

'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { Calendar as CalendarIcon, Plus, ChevronRight } from 'lucide-react';
import { CloseButton } from '@/components/CloseButton';
import { CategoryPicker } from '@/components/CategoryPicker';
import { ReminderIntervalSection } from '@/components/ReminderIntervalSection';
import { VoiceNoteButton } from '@/components/VoiceNoteButton';
import { PhotosGrid, FilesList } from '@/components/attachments';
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

  // Expandable sections
  const [noteExpanded, setNoteExpanded] = useState(false);
  const [attachmentsExpanded, setAttachmentsExpanded] = useState(false);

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

  // Handle voice recording errors (silence detection, etc.)
  const handleVoiceError = (message: string) => {
    if (message.includes('speech') || message.includes('detected')) {
      setVoiceError('No speech detected');
      setTimeout(() => setVoiceError(null), 3000);
    }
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
            New item
          </h2>
          <CloseButton onClick={handleCancel} />
        </div>

        {/* Scrollable Content */}
        <div
          ref={contentRef}
          className="flex-1 overflow-y-auto overflow-x-hidden px-5"
          style={{ scrollbarWidth: 'thin' }}
        >
          <form onSubmit={handleSubmit} className="pb-5">
            {/* Row 1: Identity (Icon Trigger + Text Input) */}
            <div className="mb-5">
              <label htmlFor="title" className="block text-[11px] font-semibold uppercase mb-2 text-[#999999] dark:text-[rgba(255,255,255,0.6)]" style={{ letterSpacing: '0.5px' }}>
                ITEM NAME
              </label>
              {/* White card wrapper for light mode */}
              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white dark:bg-[rgba(55,65,81,0.4)] border border-[#e5e5e5] dark:border-transparent">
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
                        className="flex-shrink-0 relative min-w-[44px] min-h-[44px] flex items-center justify-center"
                        aria-label={`${selectedCat.name} icon. Tap to customize`}
                      >
                        <div
                          className="w-10 h-10 rounded-[10px] flex items-center justify-center transition-all hover:scale-105"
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
                          className="w-10 h-10 rounded-[10px] flex items-center justify-center"
                          style={{ backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : '#f5f5f5' }}
                        >
                          <IconRenderer
                            icon="lucide:list"
                            className="text-xl"
                            style={{ color: '#9CA3AF' }}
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
                  className="flex-1 text-base outline-none bg-transparent text-[#1a1a1a] dark:text-white placeholder:text-[#999999] dark:placeholder:text-[rgba(255,255,255,0.5)]"
                  autoFocus
                />
              </div>
            </div>

            {/* Row 2: Category Selector */}
            <div className="mb-5">
              <label className="block text-[11px] font-semibold uppercase mb-2 text-[#999999] dark:text-[rgba(255,255,255,0.6)]" style={{ letterSpacing: '0.5px' }}>
                CATEGORY
              </label>
              <button
                type="button"
                onClick={() => setIsCategoryPickerOpen(true)}
                className={clsx(
                  "w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-colors duration-200",
                  "bg-white dark:bg-[rgba(55,65,81,0.4)]",
                  "border border-[#e5e5e5] dark:border-transparent",
                  smartCategory.shouldAnimate && "animate-glow"
                )}
              >
                <div className="flex items-center gap-2">
                  <IconRenderer
                    icon={smartCategory.selectedCategory ? smartCategory.selectedIcon : 'lucide:list'}
                    className="w-5 h-5"
                    style={(() => {
                      if (smartCategory.selectedCategory) {
                        const cat = smartCategory.selectedCategory;
                        return getSquircleIconColor(cat.name, cat.color, isDarkMode);
                      }
                      return { color: '#9CA3AF' };
                    })()}
                  />
                  <span className={clsx(
                    "text-[15px]",
                    smartCategory.selectedCategory 
                      ? "text-[#1a1a1a] dark:text-white" 
                      : "text-[#999999] dark:text-[rgba(255,255,255,0.5)]"
                  )}>
                    {smartCategory.selectedCategory?.name || 'Select category'}
                  </span>
                </div>
                <ChevronRight size={18} className="text-[#c7c7cc] dark:text-[rgba(255,255,255,0.4)]" />
              </button>
            </div>

            {/* Last Done Date */}
            <div className="mb-5">
              <label htmlFor="lastDone" className="block text-[11px] font-semibold uppercase mb-2 text-[#999999] dark:text-[rgba(255,255,255,0.6)]" style={{ letterSpacing: '0.5px' }}>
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
                            "w-full pl-4 pr-12 py-3.5 text-base rounded-xl outline-none transition-all duration-200",
                    "bg-white dark:bg-[rgba(55,65,81,0.4)]",
                    "border border-[#e5e5e5] dark:border-transparent",
                    "text-[#1a1a1a] dark:text-white",
                    "placeholder:text-[#999999] dark:placeholder:text-[rgba(255,255,255,0.5)]",
                    lastDoneError
                      ? "focus:shadow-[0_4px_12px_rgba(239,68,68,0.15)]"
                      : "focus:shadow-[0_4px_12px_rgba(59,130,246,0.15)]"
                  )}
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
                    className="w-5 h-5 flex items-center justify-center"
                  >
                    <CalendarIcon size={20} className="text-[#999999] dark:text-[rgba(255,255,255,0.6)]" strokeWidth={2} />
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

            {/* Hidden file input - always present */}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,application/pdf,.pdf,.doc,.docx,.txt"
              onChange={handleFileSelect}
              className="hidden"
            />

            {/* iOS-style Action Buttons Group */}
            <div className="mb-6 rounded-xl overflow-hidden bg-white dark:bg-transparent border border-[#e5e5e5] dark:border-transparent">
              {/* Add Note Button */}
              <button
                type="button"
                onClick={() => setNoteExpanded(!noteExpanded)}
                className="w-full flex items-center justify-between px-4 py-3.5 bg-white dark:bg-[rgba(55,65,81,0.4)] transition-colors duration-200 cursor-pointer border-b border-[#e5e5e5] dark:border-[rgba(255,255,255,0.1)]"
              >
                <div className="flex items-center gap-2">
                  <Plus size={18} className="text-[#007AFF] font-semibold" strokeWidth={2.5} />
                  <span className="text-[15px] text-[#007AFF]">
                    {noteText ? 'Edit Note' : 'Add Note'}
                  </span>
                </div>
                <ChevronRight size={18} className="text-[#c7c7cc] dark:text-[rgba(255,255,255,0.4)]" />
              </button>

              {/* Add Photos & Files Button */}
              <button
                type="button"
                onClick={handleAddPhotosAndFiles}
                className="w-full flex items-center justify-between px-4 py-3.5 bg-white dark:bg-[rgba(55,65,81,0.4)] transition-colors duration-200 cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Plus size={18} className="text-[#007AFF] font-semibold" strokeWidth={2.5} />
                  <span className="text-[15px] text-[#007AFF]">
                    {pendingPhotos.length + pendingFiles.length > 0 
                      ? `Photos & Files (${pendingPhotos.length + pendingFiles.length})`
                      : 'Add Photos & Files'
                    }
                  </span>
                </div>
                <ChevronRight size={18} className="text-[#c7c7cc] dark:text-[rgba(255,255,255,0.4)]" />
              </button>
            </div>

            {/* Note Expanded Content */}
            <div
              className={clsx(
                'overflow-hidden transition-all duration-300 ease-in-out mb-6',
                noteExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
              )}
            >
              <div className="rounded-xl overflow-hidden bg-white dark:bg-transparent border border-[#e5e5e5] dark:border-transparent">
                <textarea
                  value={noteText}
                  onChange={e => setNoteText(e.target.value)}
                  placeholder="Add details, observations, or reminders..."
                        className={clsx(
                          "w-full px-4 py-3 text-base rounded-xl outline-none transition-all duration-200 resize-y",
                    "bg-white dark:bg-[rgba(55,65,81,0.6)]",
                    "text-[#1a1a1a] dark:text-white",
                    "placeholder:text-[#999999] dark:placeholder:text-[rgba(255,255,255,0.5)]",
                    "border-none"
                  )}
                  style={{ minHeight: '100px' }}
                />
              </div>
              <div className="mt-4 flex flex-col items-center gap-2">
                {voiceError && (
                  <span className="text-sm font-medium text-red-500">
                    {voiceError}
                  </span>
                )}
                <VoiceNoteButton
                  onTranscribed={handleVoiceTranscribed}
                  onError={handleVoiceError}
                  disabled={false}
                />
              </div>
            </div>

            {/* Photos & Files Expanded Content */}
            {(pendingPhotos.length > 0 || pendingFiles.length > 0) && (
              <div className="mb-6">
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

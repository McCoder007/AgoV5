import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { format, parse, isValid } from 'date-fns';
import { useSmartCategory } from '@/hooks/useSmartCategory';
import { itemsRepo } from '@/lib/storage/itemsRepo';
import { logsRepo } from '@/lib/storage/logsRepo';
import { recentCategoriesRepo } from '@/lib/storage/recentCategories';
import { calculateNextDue } from '@/shared/utils/dateUtils';
import { fileToBase64, compressImage } from '@/lib/imageUtils';
import { LogEntry, IntervalUnit, NotifyTiming, TaskFile, Category } from '@/lib/types';
import { saveDraft, getDraft, clearDraft } from './utils/draftStorage';
import { validateDate as validateDateUtil } from './utils/validation';

interface UseNewItemFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newItemId: string, logEntry?: LogEntry) => void;
  categories: Category[];
}

export function useNewItemForm({ isOpen, onClose, onSave, categories }: UseNewItemFormProps) {
  // Form state
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<string>('ph:list-bullets-fill');
  const [hasCustomIcon, setHasCustomIcon] = useState(false);
  const [lastDoneInput, setLastDoneInput] = useState('');
  const [lastDoneError, setLastDoneError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // UI state
  const [isAnimating, setIsAnimating] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isIconPickerOpen, setIsIconPickerOpen] = useState(false);
  const [isCategoryPickerOpen, setIsCategoryPickerOpen] = useState(false);
  const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);
  const [isAttachmentsModalOpen, setIsAttachmentsModalOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Reminder state
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderInterval, setReminderInterval] = useState(30);
  const [reminderUnit, setReminderUnit] = useState<IntervalUnit>('days');
  const [notifyTiming, setNotifyTiming] = useState<NotifyTiming>('1-week');

  // Note content
  const [noteText, setNoteText] = useState('');

  // Attachments
  const [pendingPhotos, setPendingPhotos] = useState<string[]>([]);
  const [pendingFiles, setPendingFiles] = useState<TaskFile[]>([]);

  // Constants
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

  // Refs
  const inputRef = useRef<HTMLInputElement>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const nativeDateRef = useRef<HTMLInputElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Smart category hook
  const smartCategory = useSmartCategory(title, categories);

  // Derived state
  const selectedCategory = useMemo(() => {
    return categories.find(c => c.id === categoryId);
  }, [categories, categoryId]);

  const formattedDateForDisplay = useMemo(() => {
    if (!lastDoneInput) return '';
    const parsed = parse(lastDoneInput, 'MM/dd/yyyy', new Date());
    if (isValid(parsed)) {
      return format(parsed, 'MMM d, yyyy');
    }
    return '';
  }, [lastDoneInput]);

  const lastDoneNativeValue = useMemo(() => {
    if (!lastDoneInput) return '';
    const parsed = parse(lastDoneInput, 'MM/dd/yyyy', new Date());
    return isValid(parsed) ? format(parsed, 'yyyy-MM-dd') : '';
  }, [lastDoneInput]);

  const isImageFile = (file: File) => IMAGE_TYPES.includes(file.type);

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
      // Reset all state FIRST before checking for draft
      setTitle('');
      setCategoryId('');
      setSelectedIcon('ph:list-bullets-fill');
      setHasCustomIcon(false);
      setNoteText('');
      setPendingPhotos([]);
      setPendingFiles([]);
      setLastDoneInput(format(new Date(), 'MM/dd/yyyy'));
      setLastDoneError('');
      setReminderEnabled(false);
      setReminderInterval(30);
      setReminderUnit('days');
      setNotifyTiming('1-week');

      // IMPORTANT: Reset smart category hook state
      smartCategory.reset();

      setShouldRender(true);
      setIsSubmitting(false);
      setErrorMessage(null);

      // Then check for draft and restore if it exists
      const draft = getDraft();
      if (draft) {
        setTitle(draft.title);
        setCategoryId(draft.categoryId);
        if (draft.categoryId) {
          const category = categories.find(c => c.id === draft.categoryId);
          if (category) {
            setSelectedIcon(category.icon || 'ph:list-bullets-fill');
            smartCategory.selectCategory(category);
          }
        }
        setNoteText(draft.noteText ?? '');
        setPendingPhotos(draft.pendingPhotos ?? []);
        setPendingFiles(draft.pendingFiles ?? []);
      }

      animationTimer = setTimeout(() => {
        setIsAnimating(true);
      }, 10);
    } else {
      setIsAnimating(false);
      closeTimer = setTimeout(() => {
        setShouldRender(false);
      }, 400);
    }

    return () => {
      clearTimeout(animationTimer);
      clearTimeout(closeTimer);
    };
  }, [isOpen, categories]);

  // Scroll to bottom when reminder is enabled
  useEffect(() => {
    if (reminderEnabled) {
      const timer = setTimeout(() => {
        contentRef.current?.scrollTo({
          top: contentRef.current.scrollHeight,
          behavior: 'smooth'
        });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [reminderEnabled]);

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

  // Save draft (debounced)
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      if (title.trim() || categoryId || noteText.trim() || pendingPhotos.length || pendingFiles.length) {
        saveDraft({
          title,
          categoryId,
          noteText: noteText.trim() || undefined,
          pendingPhotos: pendingPhotos.length ? pendingPhotos : undefined,
          pendingFiles: pendingFiles.length ? pendingFiles : undefined,
        });
      } else {
        clearDraft();
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [title, categoryId, noteText, pendingPhotos.length, pendingFiles.length, isOpen]);

  // Focus management
  useEffect(() => {
    if (isAnimating && isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isAnimating, isOpen]);

  // Handlers
  const handleCancel = useCallback(() => {
    clearDraft();
    onClose();
  }, [onClose]);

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
  }, [isOpen, handleCancel]);

  const validateDate = (val: string) => {
    const result = validateDateUtil(val);
    setLastDoneError(result.error);
    return result.isValid;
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

    e.target.value = '';
  };

  const handleRemovePhoto = (index: number) => {
    setPendingPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleRemoveFile = (fileId: string) => {
    setPendingFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const handleAddPhotosAndFiles = () => {
    fileInputRef.current?.click();
  };

  const scrollToDate = () => {
    setTimeout(() => {
      dateInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 300);
  };

  return {
    // State
    title,
    setTitle,
    categoryId,
    setCategoryId,
    selectedIcon,
    setSelectedIcon,
    hasCustomIcon,
    setHasCustomIcon,
    lastDoneInput,
    setLastDoneInput,
    lastDoneError,
    isSubmitting,
    isAnimating,
    shouldRender,
    isPickerOpen,
    setIsPickerOpen,
    isIconPickerOpen,
    setIsIconPickerOpen,
    isCategoryPickerOpen,
    setIsCategoryPickerOpen,
    isNotesModalOpen,
    setIsNotesModalOpen,
    isAttachmentsModalOpen,
    setIsAttachmentsModalOpen,
    isDarkMode,
    reminderEnabled,
    setReminderEnabled,
    reminderInterval,
    setReminderInterval,
    reminderUnit,
    setReminderUnit,
    notifyTiming,
    setNotifyTiming,
    noteText,
    setNoteText,
    pendingPhotos,
    pendingFiles,
    errorMessage,

    // Refs
    inputRef,
    dateInputRef,
    nativeDateRef,
    sheetRef,
    contentRef,
    fileInputRef,

    // Derived state
    smartCategory,
    selectedCategory,
    formattedDateForDisplay,
    lastDoneNativeValue,

    // Handlers
    handleCancel,
    handleDateBlur,
    handleNativeDateChange,
    handleSubmit,
    handleFileSelect,
    handleRemovePhoto,
    handleRemoveFile,
    handleAddPhotosAndFiles,
    scrollToDate,
  };
}

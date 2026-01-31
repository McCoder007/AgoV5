import { useRef } from 'react';
import { Item, LogEntry, TaskFile } from '@/lib/types';
import { logsRepo } from '@/lib/storage/logsRepo';
import { itemsRepo } from '@/lib/storage/itemsRepo';
import { itemService } from '@/lib/storage/itemService';
import { fileToBase64, compressImage } from '@/lib/imageUtils';

const MAX_PHOTOS = 6;
const MAX_FILES = 3;

// Image file types that should be categorized as photos
const IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/heif',
  'image/heic',
  'image/webp',
  'image/gif'
];

interface UseItemActionsParams {
  itemId: string;
  item: Item | undefined;
  reloadItems: () => void;
  reloadLogsForItem: (itemId: string) => void;
  setEditingLog: (log: LogEntry | null) => void;
  setCardPulseAnimation: (animation: 'none' | 'done' | 'undo') => void;
  setFabBouncing: (bouncing: boolean) => void;
  setToastMessage: (message: string | null) => void;
  setPreviewingFile: (file: TaskFile | null) => void;
}

/**
 * Custom hook for item actions including log operations, photo/file handling, and task completion
 */
export function useItemActions({
  itemId,
  item,
  reloadItems,
  reloadLogsForItem,
  setEditingLog,
  setCardPulseAnimation,
  setFabBouncing,
  setToastMessage,
  setPreviewingFile
}: UseItemActionsParams) {
  const photosAndFilesInputRef = useRef<HTMLInputElement>(null);

  const isImageFile = (file: File) => IMAGE_TYPES.includes(file.type);

  const handleLogClick = (log: LogEntry) => {
    setEditingLog(log);
  };

  const handleSaveLog = async (date: string, note?: string, photos?: string[], files?: TaskFile[]) => {
    const editingLog = item; // This needs to be passed differently in the refactored version
    // await logsRepo.update(editingLog.id, { date, note, photos, files });
    await itemService.syncItemNextDue(itemId);
    reloadItems();
    reloadLogsForItem(itemId);
  };

  const handleDone = async () => {
    if (!item) return;

    // Trigger FAB bounce animation immediately
    setFabBouncing(true);

    await itemService.completeItem(item.id);

    // Use requestAnimationFrame to ensure DOM is ready before triggering animation
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setCardPulseAnimation('done');
      });
    });

    // Delay data reloads until animation has started
    setTimeout(() => {
      reloadItems();
      reloadLogsForItem(itemId);
    }, 50);

    // Reset animation states after animation completes
    setTimeout(() => {
      setFabBouncing(false);
      setCardPulseAnimation('none');
    }, 500);
  };

  const handleDeleteLog = async (logId: string) => {
    await itemService.deleteLog(itemId, logId);
    reloadItems();
    reloadLogsForItem(itemId);
  };

  const handleSaveNote = async (text: string) => {
    if (!item) return;
    await itemsRepo.update(itemId, {
      notes: {
        ...item.notes,
        text: text.trim() || undefined
      }
    });
    reloadItems();
  };

  const handlePhotosAndFilesClick = () => {
    photosAndFilesInputRef.current?.click();
  };

  const handlePhotosAndFilesSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !item) {
      e.target.value = '';
      return;
    }

    const currentPhotos = item.notes?.photos || [];
    const currentFiles = item.notes?.files || [];
    const photosToAdd: string[] = [];
    const filesToAdd: TaskFile[] = [];

    // Process each file
    for (const file of files) {
      // Validate file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        setToastMessage(`${file.name} must be under 10MB`);
        setTimeout(() => setToastMessage(null), 2000);
        continue;
      }

      if (isImageFile(file)) {
        // Handle as photo
        if (currentPhotos.length + photosToAdd.length >= MAX_PHOTOS) {
          setToastMessage(`Maximum ${MAX_PHOTOS} photos allowed`);
          setTimeout(() => setToastMessage(null), 2000);
          continue;
        }

        try {
          const base64 = await fileToBase64(file);
          const compressed = await compressImage(base64, 800, 0.7);
          photosToAdd.push(compressed);
        } catch (error) {
          console.error('Error processing photo:', error);
          setToastMessage(`Failed to add ${file.name}. Please try again.`);
          setTimeout(() => setToastMessage(null), 2000);
        }
      } else {
        // Handle as file
        const allowedTypes = [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'text/plain'
        ];

        if (!allowedTypes.includes(file.type)) {
          setToastMessage(`${file.name} is an unsupported file type.`);
          setTimeout(() => setToastMessage(null), 2000);
          continue;
        }

        if (currentFiles.length + filesToAdd.length >= MAX_FILES) {
          setToastMessage(`Maximum ${MAX_FILES} files allowed`);
          setTimeout(() => setToastMessage(null), 2000);
          continue;
        }

        try {
          const base64 = await fileToBase64(file);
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
          setToastMessage(`Failed to add ${file.name}. Please try again.`);
          setTimeout(() => setToastMessage(null), 2000);
        }
      }
    }

    // Update item with new photos and files
    if (photosToAdd.length > 0 || filesToAdd.length > 0) {
      await itemsRepo.update(itemId, {
        notes: {
          ...item.notes,
          photos: photosToAdd.length > 0 ? [...currentPhotos, ...photosToAdd] : item.notes?.photos,
          files: filesToAdd.length > 0 ? [...currentFiles, ...filesToAdd] : item.notes?.files
        }
      });
      reloadItems();
    }

    e.target.value = ''; // Reset input
  };

  const handleRemovePhoto = async (index: number) => {
    if (!item) return;
    const currentPhotos = item.notes?.photos || [];
    const updatedPhotos = currentPhotos.filter((_, i) => i !== index);
    await itemsRepo.update(itemId, {
      notes: {
        ...item.notes,
        photos: updatedPhotos.length > 0 ? updatedPhotos : undefined
      }
    });
    reloadItems();
  };

  const handleRemoveFile = async (fileId: string) => {
    if (!item) return;
    const files = (item.notes?.files || []).filter(f => f.id !== fileId);
    await itemsRepo.update(itemId, {
      notes: {
        ...item.notes,
        files: files.length > 0 ? files : undefined
      }
    });
    reloadItems();
  };

  const handleFilePreview = (file: TaskFile) => {
    setPreviewingFile(file);
  };

  const handlePhotoPreview = (photo: string, index: number) => {
    let mimeType = 'image/jpeg';
    if (photo.startsWith('data:')) {
      const mimeMatch = photo.match(/data:([^;]+)/);
      if (mimeMatch) {
        mimeType = mimeMatch[1];
      }
    }

    const base64Data = photo.includes(',') ? photo.split(',')[1] : photo;
    const estimatedSize = Math.floor((base64Data.length * 3) / 4);

    const taskFile: TaskFile = {
      id: `photo_${index}_${Date.now()}`,
      name: `Photo ${index + 1}.jpg`,
      size: estimatedSize,
      type: mimeType,
      data: photo,
      uploadedAt: Date.now()
    };

    setPreviewingFile(taskFile);
  };

  const handleLogPhotoPreview = (photo: string, index: number) => {
    handlePhotoPreview(photo, index);
  };

  // Format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return {
    photosAndFilesInputRef,
    handleLogClick,
    handleSaveLog,
    handleDone,
    handleDeleteLog,
    handleSaveNote,
    handlePhotosAndFilesClick,
    handlePhotosAndFilesSelect,
    handleRemovePhoto,
    handleRemoveFile,
    handleFilePreview,
    handlePhotoPreview,
    handleLogPhotoPreview,
    formatFileSize
  };
}

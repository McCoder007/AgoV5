import { LogEntry, TaskFile } from '@/lib/types';

export interface EditLogModalProps {
    isOpen: boolean;
    onClose: () => void;
    log: LogEntry | null;
    onSave: (date: string, note?: string, photos?: string[], files?: TaskFile[]) => Promise<void>;
    onDelete: () => Promise<void>;
    onShowToast?: (message: string) => void;
    onPhotoPreview?: (photo: string, index: number) => void;
    onFilePreview?: (file: TaskFile) => void;
}

// Constants
export const MAX_PHOTOS = 6;
export const MAX_FILES = 3;
export const IMAGE_TYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/heif',
    'image/heic',
    'image/webp',
    'image/gif'
];
export const ALLOWED_FILE_TYPES = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain'
];
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

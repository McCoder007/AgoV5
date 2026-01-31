import { useState, useRef } from 'react';
import { TaskFile } from '@/lib/types';
import { fileToBase64, compressImage } from '@/lib/imageUtils';
import { MAX_PHOTOS, MAX_FILES, IMAGE_TYPES, ALLOWED_FILE_TYPES, MAX_FILE_SIZE } from '../types';

interface UseLogOperationsOptions {
    onSave: (date: string, note?: string, photos?: string[], files?: TaskFile[]) => Promise<void>;
    onDelete: () => Promise<void>;
    onClose: () => void;
    onShowToast?: (message: string) => void;
}

export function useLogOperations({ onSave, onDelete, onClose, onShowToast }: UseLogOperationsOptions) {
    const [saving, setSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const photosAndFilesInputRef = useRef<HTMLInputElement>(null);

    const isImageFile = (file: File) => IMAGE_TYPES.includes(file.type);

    const handleSave = async (formData: { date: string; note?: string; photos?: string[]; files?: TaskFile[] } | null) => {
        if (!formData) return;

        setSaving(true);
        try {
            await onSave(formData.date, formData.note, formData.photos, formData.files);
            onClose();
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await onDelete();
            onClose();
        } finally {
            setIsDeleting(false);
        }
    };

    const handlePhotosAndFilesClick = () => {
        photosAndFilesInputRef.current?.click();
    };

    const handlePhotosAndFilesSelect = async (
        e: React.ChangeEvent<HTMLInputElement>,
        currentPhotos: string[],
        currentFiles: TaskFile[],
        addPhotos: (photos: string[]) => void,
        addFiles: (files: TaskFile[]) => void
    ) => {
        const selectedFiles = Array.from(e.target.files || []);
        if (!selectedFiles.length) {
            e.target.value = '';
            return;
        }

        const photosToAdd: string[] = [];
        const filesToAdd: TaskFile[] = [];

        // Process each file
        for (const file of selectedFiles) {
            // Validate file size (10MB limit)
            if (file.size > MAX_FILE_SIZE) {
                onShowToast?.(`${file.name} must be under 10MB`);
                continue;
            }

            if (isImageFile(file)) {
                // Handle as photo
                if (currentPhotos.length + photosToAdd.length >= MAX_PHOTOS) {
                    onShowToast?.(`Maximum ${MAX_PHOTOS} photos allowed`);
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
                    onShowToast?.(`Failed to add ${file.name}. Please try again.`);
                }
            } else {
                // Handle as file
                if (!ALLOWED_FILE_TYPES.includes(file.type)) {
                    onShowToast?.(`${file.name} is an unsupported file type.`);
                    continue;
                }

                if (currentFiles.length + filesToAdd.length >= MAX_FILES) {
                    onShowToast?.(`Maximum ${MAX_FILES} files allowed`);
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
                    onShowToast?.(`Failed to add ${file.name}. Please try again.`);
                }
            }
        }

        // Update state with new photos and files
        if (photosToAdd.length > 0) {
            addPhotos(photosToAdd);
        }
        if (filesToAdd.length > 0) {
            addFiles(filesToAdd);
        }

        e.target.value = ''; // Reset input
    };

    return {
        saving,
        isDeleting,
        showDeleteConfirm,
        photosAndFilesInputRef,
        handleSave,
        handleDelete,
        setShowDeleteConfirm,
        handlePhotosAndFilesClick,
        handlePhotosAndFilesSelect,
    };
}

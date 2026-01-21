'use client';

import { useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useDataContext } from '@/contexts/DataContext';
import { itemsRepo } from '@/lib/storage/itemsRepo';
import { TaskFile } from '@/lib/types';
import { fileToBase64, compressImage } from '@/lib/imageUtils';
import { PhotosGrid, FilesList } from '@/components/attachments';
import dynamic from 'next/dynamic';

const FilePreviewModal = dynamic(
    () => import('@/components/FilePreviewModal').then(m => ({ default: m.FilePreviewModal })),
    { ssr: false }
);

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

const isImageFile = (file: File) => IMAGE_TYPES.includes(file.type);

export default function AttachmentsManagerPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const { items, reloadItems } = useDataContext();
    
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [previewingFile, setPreviewingFile] = useState<TaskFile | null>(null);
    const photosAndFilesInputRef = useRef<HTMLInputElement>(null);

    const item = items.find(i => i.id === id);
    const photos = item?.notes?.photos || [];
    const files = item?.notes?.files || [];

    const handlePhotosAndFilesClick = () => {
        photosAndFilesInputRef.current?.click();
    };

    const handlePhotosAndFilesSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFiles = Array.from(e.target.files || []);
        if (!selectedFiles.length || !item) {
            e.target.value = '';
            return;
        }

        const currentPhotos = item.notes?.photos || [];
        const currentFiles = item.notes?.files || [];
        const photosToAdd: string[] = [];
        const filesToAdd: TaskFile[] = [];

        // Process each file
        for (const file of selectedFiles) {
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
                    // Convert to base64
                    const base64 = await fileToBase64(file);
                    
                    // Compress image (800px max width, 70% quality)
                    const compressed = await compressImage(base64, 800, 0.7);
                    photosToAdd.push(compressed);
                } catch (error) {
                    console.error('Error processing photo:', error);
                    setToastMessage(`Failed to add ${file.name}. Please try again.`);
                    setTimeout(() => setToastMessage(null), 2000);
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
                    setToastMessage(`Failed to add ${file.name}. Please try again.`);
                    setTimeout(() => setToastMessage(null), 2000);
                }
            }
        }

        // Update item with new photos and files
        if (photosToAdd.length > 0 || filesToAdd.length > 0) {
            await itemsRepo.update(id, {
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
        await itemsRepo.update(id, {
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
        await itemsRepo.update(id, {
            notes: {
                ...item.notes,
                files: files.length > 0 ? files : undefined
            }
        });
        reloadItems();
    };

    const handlePhotoPreview = (photo: string, index: number) => {
        // Extract mime type from base64 data URL if present
        let mimeType = 'image/jpeg';
        if (photo.startsWith('data:')) {
            const mimeMatch = photo.match(/data:([^;]+)/);
            if (mimeMatch) {
                mimeType = mimeMatch[1];
            }
        }

        // Estimate file size from base64 string length
        const base64Data = photo.includes(',') ? photo.split(',')[1] : photo;
        const estimatedSize = Math.floor((base64Data.length * 3) / 4);

        // Create TaskFile object from photo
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

    const handleFilePreview = (file: TaskFile) => {
        setPreviewingFile(file);
    };

    if (!item) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-white dark:bg-black text-gray-400">
                <div className="animate-pulse">Loading...</div>
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-[100dvh] bg-white dark:bg-black">
            {/* Status Bar Spacer */}
            <div style={{ height: '54px' }} />

            {/* Navigation Bar */}
            <div
                className="flex items-center justify-between px-5 bg-white dark:bg-black border-b border-[rgba(0,0,0,0.1)] dark:border-[rgba(255,255,255,0.1)]"
                style={{
                    height: '44px'
                }}
            >
                <button
                    onClick={() => router.back()}
                    className="text-[#007aff]"
                    style={{
                        fontSize: '17px',
                        fontWeight: 400,
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0
                    }}
                >
                    Back
                </button>
                <h1
                    className="text-black dark:text-white"
                    style={{
                        fontSize: '17px',
                        fontWeight: 600,
                        position: 'absolute',
                        left: '50%',
                        transform: 'translateX(-50%)'
                    }}
                >
                    Attachments
                </h1>
                <button
                    onClick={() => router.back()}
                    className="text-[#007aff]"
                    style={{
                        fontSize: '17px',
                        fontWeight: 400,
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0
                    }}
                >
                    Done
                </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto" style={{ padding: '20px' }}>
                {/* Photos Section */}
                <div style={{ marginTop: '0', marginBottom: '24px' }}>
                    <h2
                        className="text-[rgba(0,0,0,0.5)] dark:text-[#8e8e93] uppercase"
                        style={{
                            fontSize: '13px',
                            fontWeight: 600,
                            letterSpacing: '0.5px',
                            marginBottom: '12px'
                        }}
                    >
                        PHOTOS
                    </h2>
                    <PhotosGrid
                        photos={photos}
                        onRemove={handleRemovePhoto}
                        onAdd={handlePhotosAndFilesClick}
                        onPreview={handlePhotoPreview}
                        maxPhotos={MAX_PHOTOS}
                        showLabel={false}
                    />
                </div>

                {/* Files Section */}
                <div style={{ marginTop: '24px' }}>
                    <h2
                        className="text-[rgba(0,0,0,0.5)] dark:text-[#8e8e93] uppercase"
                        style={{
                            fontSize: '13px',
                            fontWeight: 600,
                            letterSpacing: '0.5px',
                            marginBottom: '12px'
                        }}
                    >
                        FILES
                    </h2>
                    <FilesList
                        files={files}
                        onRemove={handleRemoveFile}
                        onAdd={handlePhotosAndFilesClick}
                        onPreview={handleFilePreview}
                        maxFiles={MAX_FILES}
                        showLabel={false}
                    />
                </div>
            </div>

            {/* Hidden file input */}
            <input
                type="file"
                accept="image/*,application/pdf,.pdf,.doc,.docx,.txt"
                multiple
                onChange={handlePhotosAndFilesSelect}
                ref={photosAndFilesInputRef}
                style={{ display: 'none' }}
            />

            {/* File Preview Modal */}
            <FilePreviewModal
                isOpen={!!previewingFile}
                onClose={() => setPreviewingFile(null)}
                file={previewingFile}
            />

            {/* Toast */}
            {toastMessage && (
                <div 
                    className="fixed bottom-24 left-1/2 -translate-x-1/2 px-6 py-3 rounded-xl bg-black/80 dark:bg-white/90 text-white dark:text-black text-sm font-medium z-50 animate-fade-in"
                >
                    {toastMessage}
                </div>
            )}
        </div>
    );
}

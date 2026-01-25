'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useDataContext } from '@/contexts/DataContext';
import { HistoryList } from '@/components/HistoryList';

const EditLogModal = dynamic(
    () => import('@/components/EditLogModal').then(m => ({ default: m.EditLogModal })),
    { ssr: false }
);

const EditItemSheet = dynamic(
    () => import('@/components/EditItemSheet').then(m => ({ default: m.EditItemSheet })),
    { ssr: false }
);

const AddNoteModal = dynamic(
    () => import('@/components/AddNoteModal').then(m => ({ default: m.AddNoteModal })),
    { ssr: false }
);

const EditNotesModal = dynamic(
    () => import('@/components/EditNotesModal').then(m => ({ default: m.EditNotesModal })),
    { ssr: false }
);

const FilePreviewModal = dynamic(
    () => import('@/components/FilePreviewModal').then(m => ({ default: m.FilePreviewModal })),
    { ssr: false }
);


import { logsRepo } from '@/lib/storage/logsRepo';
import { itemsRepo } from '@/lib/storage/itemsRepo';
import { itemService } from '@/lib/storage/itemService';
import { getTodayDateString, diffDaysDateOnly, parseDateOnly, intervalToDays, calculateIntervalProgress, formatNextDue, formatIntervalUnit, formatTimeAgo, daysUntilDue, getItemColor, getTaskStatus, getStatusPillClass } from '@/lib/dateUtils';
import { LogEntry, TaskFile } from '@/lib/types';
import { getCategoryColors, getSquircleBackground, getSquircleIconColor } from '@/lib/colorUtils';
import { fileToBase64, compressImage } from '@/lib/imageUtils';
import { IconRenderer } from '@/components/IconRenderer';
import { CATEGORY_DEFAULT_ICONS } from '@/lib/categoryConstants';
import Link from 'next/link';
import { Pencil, ChevronRight, Check } from 'lucide-react';
import { BackButton } from '@/components/BackButton';

export default function ItemDetailPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const { items, itemsLoading, reloadItems, categories, reloadCategories, getLogsForItem, reloadLogsForItem } = useDataContext();

    // Use cached logs from context (instant!)
    const logs = getLogsForItem(id);

    const [editingLog, setEditingLog] = useState<LogEntry | null>(null);
    const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
    const [isEditNotesModalOpen, setIsEditNotesModalOpen] = useState(false);
    const [previewingFile, setPreviewingFile] = useState<TaskFile | null>(null);

    // Animation states for FAB feedback
    const [cardPulseAnimation, setCardPulseAnimation] = useState<'none' | 'done' | 'undo'>('none');
    const [fabBouncing, setFabBouncing] = useState(false);

    // Ref for combined photos and files input
    const photosAndFilesInputRef = useRef<HTMLInputElement>(null);

    // Check if any modal/sheet is open to hide the FAB
    const isAnyModalOpen = isEditSheetOpen || !!editingLog || isNoteModalOpen || isEditNotesModalOpen || !!previewingFile;

    // Max photos and files per task
    const MAX_PHOTOS = 6;
    const MAX_FILES = 3;


    const item = items.find(i => i.id === id);
    const category = categories.find(c => c.id === item?.categoryId);
    const lastLog = logs[0]; // logs are sorted desc by date

    // Get display icon: item.icon > category.icon > default
    const getDefaultCategoryIcon = (cat: typeof category): string => {
        if (!cat) return 'ph:list-bullets-fill';
        return CATEGORY_DEFAULT_ICONS[cat.id.toLowerCase()] || CATEGORY_DEFAULT_ICONS[cat.name.toLowerCase()] || 'ph:list-bullets-fill';
    };
    const displayIcon = item?.icon || category?.icon || getDefaultCategoryIcon(category);
    const today = getTodayDateString();
    const daysAgo = lastLog ? diffDaysDateOnly(today, lastLog.date) : 0;

    // Circle progress calculations for items with reminders
    const hasReminder = item?.reminder?.enabled && item.reminder.interval > 0;
    const intervalDays = hasReminder
        ? intervalToDays(item!.reminder!.interval, item!.reminder!.intervalUnit)
        : 0;
    const progress = hasReminder && lastLog
        ? calculateIntervalProgress(lastLog.date, intervalDays)
        : 0;

    // Determine if overdue
    const isOverdue = hasReminder && item!.reminder!.nextDue && progress >= 100;

    // Get due status info for reminder card
    const dueStatus = useMemo(() => {
        if (!hasReminder || !item?.reminder?.nextDue) return null;
        return formatNextDue(item.reminder.nextDue);
    }, [hasReminder, item?.reminder?.nextDue]);

    // Get item color using new 3-color system
    const itemColor = useMemo(() => {
        if (!hasReminder || !item?.reminder?.nextDue) return 'neutral';
        const daysUntil = daysUntilDue(item.reminder.nextDue);
        return getItemColor(daysUntil, intervalDays);
    }, [hasReminder, item?.reminder?.nextDue, intervalDays]);

    // Get task status for status pill
    const taskStatus = useMemo(() => {
        if (!hasReminder) return null;
        const nextDueStr = item?.reminder?.nextDue || null;
        const daysSince = lastLog ? diffDaysDateOnly(today, lastLog.date) : null;
        return getTaskStatus(!!hasReminder, daysSince, nextDueStr, intervalDays);
    }, [hasReminder, lastLog, today, item?.reminder?.nextDue, intervalDays]);

    // Format interval for display (e.g., "Every 30 days")
    const formatIntervalDisplay = () => {
        if (!hasReminder || !item?.reminder) return '';
        const { interval, intervalUnit } = item.reminder;
        return `Every ${interval} ${formatIntervalUnit(interval, intervalUnit)}`;
    };

    // Format date for footer display (e.g., "Oct 16, 2024")
    const formatFooterDate = (dateStr: string | null | undefined): string => {
        if (!dateStr) return '';
        const date = parseDateOnly(dateStr);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const handleLogClick = (log: LogEntry) => {
        setEditingLog(log);
    };

    const handleSaveLog = async (date: string, note?: string, photos?: string[], files?: TaskFile[]) => {
        if (!editingLog) return;
        await logsRepo.update(editingLog.id, { date, note, photos, files });
        await itemService.syncItemNextDue(id);
        reloadItems();
        reloadLogsForItem(id);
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
            reloadLogsForItem(id);
        }, 50);

        // Reset animation states after animation completes
        setTimeout(() => {
            setFabBouncing(false);
            setCardPulseAnimation('none');
        }, 500);
    };

    const handleDeleteLog = async () => {
        if (!editingLog) return;
        await itemService.deleteLog(id, editingLog.id);
        reloadItems();
        reloadLogsForItem(id);
    };

    const handleSaveNote = async (text: string) => {
        if (!item) return;
        await itemsRepo.update(id, {
            notes: {
                ...item.notes,
                text: text.trim() || undefined
            }
        });
        reloadItems();
    };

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

    // Combined photos and files handler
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

    const handleFilePreview = (file: TaskFile) => {
        setPreviewingFile(file);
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
        // Base64 encoding: 4 characters represent 3 bytes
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

    const handleLogPhotoPreview = (photo: string, index: number) => {
        handlePhotoPreview(photo, index);
    };

    // Format file size
    const formatFileSize = (bytes: number): string => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    // Get file icon based on type
    const getFileIcon = (type: string) => {
        if (type === 'application/pdf') {
            return (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="#DC2626" stroke="none">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                </svg>
            );
        }
        if (type.includes('word') || type.includes('document')) {
            return (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="#2B579A" stroke="none">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                </svg>
            );
        }
        if (type.includes('excel') || type.includes('spreadsheet')) {
            return (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="#217346" stroke="none">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                </svg>
            );
        }
        if (type.startsWith('image/')) {
            return (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                </svg>
            );
        }
        return (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
            </svg>
        );
    };

    // Format creation date
    const formatCreatedDate = (dateStr: string) => {
        try {
            const d = parseDateOnly(dateStr);
            return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
        } catch {
            return dateStr;
        }
    };

    // Format days ago display using unified time formatting
    const formatDaysAgo = (days: number): string => {
        return formatTimeAgo(days);
    };

    if (itemsLoading) return (
        <div className="flex items-center justify-center min-h-screen bg-white dark:bg-black text-gray-400">
            <div className="animate-pulse font-sans">Loading...</div>
        </div>
    );
    if (!item) return <div className="p-10 text-center font-sans">Item not found</div>;

    return (
        <div className="flex flex-col min-h-[100dvh] bg-white dark:bg-black font-sans">
            {/* Header Section */}
            <header className="flex flex-col">
                <div className="px-6 pt-[calc(1.25rem+env(safe-area-inset-top,0px))] pb-5 border-b border-border-color dark:border-border-color bg-linear-to-b from-[#f8fafb] to-white dark:from-[#1c1c1e] dark:to-black">
                    <div className="flex justify-between items-center mb-5">
                        <BackButton onClick={() => router.back()} />
                        <button
                            onClick={() => setIsEditSheetOpen(true)}
                            className="flex items-center justify-center min-w-[44px] min-h-[44px] text-text-secondary dark:text-text-secondary hover:text-text-primary dark:hover:text-white transition-colors"
                        >
                            <Pencil size={20} />
                        </button>
                    </div>

                    <div className="flex justify-between items-start gap-4">
                        {/* Large Squircle Icon */}
                        {item && (
                            <div className="flex-shrink-0">
                                <div
                                    className="w-16 h-16 rounded-lg flex items-center justify-center"
                                    style={category ? getSquircleBackground(category.name, category.color, document.documentElement.classList.contains('dark')) : { backgroundColor: 'rgba(0, 0, 0, 0.1)' }}
                                >
                                    <IconRenderer
                                        icon={displayIcon}
                                        className="text-4xl"
                                        style={category ? getSquircleIconColor(category.name, category.color, document.documentElement.classList.contains('dark')) : { color: '#4B5563' }}
                                    />
                                </div>
                            </div>
                        )}
                        <div className="flex-1 min-w-0">
                            <h1 className="text-2xl font-bold leading-tight tracking-[-0.3px] text-black dark:text-white mb-1.5 line-clamp-3">
                                {item.title}
                            </h1>
                            {category && (
                                <span
                                    className="uppercase"
                                    style={{
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        letterSpacing: '0.5px',
                                        color: getCategoryColors(category.name, category.color, document.documentElement.classList.contains('dark')).color
                                    }}
                                >
                                    {category.name}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Interval Section Header and Card (only shown when reminder exists) */}
                    {hasReminder && (
                        <button
                            onClick={() => setIsEditSheetOpen(true)}
                            className={`w-full mt-5 p-4 rounded-xl bg-white dark:bg-[#1c1c1e] border border-[#e5e5e5] dark:border-transparent text-left cursor-pointer transition-colors hover:opacity-90 active:opacity-70 ${cardPulseAnimation === 'done' ? 'animate-card-pulse' :
                                cardPulseAnimation === 'undo' ? 'animate-card-undo' : ''
                                }`}
                            aria-label="Edit interval"
                        >
                            {/* Top Row: Interval Text + Chevron */}
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-[20px] font-semibold leading-[1.2] text-[#1a1a1a] dark:text-white">
                                    {formatIntervalDisplay()}
                                </p>
                                <ChevronRight
                                    size={18}
                                    className="flex-shrink-0"
                                    style={{ color: '#c7c7cc' }}
                                />
                            </div>

                            {/* Status Badge (Overdue) */}
                            {taskStatus && (
                                <div className="mb-3">
                                    <span
                                        className={`text-[13px] font-semibold ${taskStatus.color === 'red' ? 'text-[#FF3B30]' : ''} status-pill-animated`}
                                    >
                                        {taskStatus.statusText}
                                    </span>
                                </div>
                            )}

                            {/* Date Row */}
                            <div className="flex gap-4">
                                {/* Last Date Column */}
                                <div className="flex-1 flex flex-col gap-1">
                                    <span className="text-[11px] uppercase tracking-[0.5px] font-semibold text-[#999999] dark:text-[#666]">
                                        LAST
                                    </span>
                                    <span className="text-[15px] font-medium text-[#1a1a1a] dark:text-white">
                                        {lastLog ? formatFooterDate(lastLog.date) : '—'}
                                    </span>
                                </div>

                                {/* Due Date Column */}
                                <div className="flex-1 flex flex-col gap-1">
                                    <span className="text-[11px] uppercase tracking-[0.5px] font-semibold text-[#999999] dark:text-[#666]">
                                        DUE
                                    </span>
                                    <span className="text-[15px] font-medium text-[#1a1a1a] dark:text-white">
                                        {item?.reminder?.nextDue ? formatFooterDate(item.reminder.nextDue) : '—'}
                                    </span>
                                </div>
                            </div>
                        </button>
                    )}
                </div>
            </header>

            <main className="flex-1 px-5 relative">
                {/* Last Completed Card - Only for items without interval/reminder */}
                {!hasReminder && lastLog && (
                    <div
                        className="mt-5 mb-4 rounded-xl bg-white dark:bg-[#1c1c1e] border border-[#e5e5e5] dark:border-transparent"
                        style={{ padding: '16px' }}
                    >
                        {/* Label */}
                        <div
                            className="uppercase text-[#999999] dark:text-[rgba(255,255,255,0.5)]"
                            style={{
                                fontSize: '11px',
                                fontWeight: 600,
                                letterSpacing: '0.5px',
                                marginBottom: '8px',
                            }}
                        >
                            LAST COMPLETED
                        </div>

                        {/* Date */}
                        <div
                            className="text-[#1a1a1a] dark:text-white"
                            style={{
                                fontSize: '20px',
                                fontWeight: 600,
                                marginBottom: '4px',
                            }}
                        >
                            {formatFooterDate(lastLog.date)}
                        </div>

                        {/* Relative time */}
                        <div
                            className="text-[#666666] dark:text-[rgba(255,255,255,0.6)]"
                            style={{
                                fontSize: '15px',
                            }}
                        >
                            {daysAgo === 0 ? 'Today' : formatTimeAgo(daysAgo)}
                        </div>
                    </div>
                )}

                {/* Compact Details Rows */}
                {(() => {
                    const photos = item.notes?.photos;
                    const files = item.notes?.files;
                    const noteText = item.notes?.text;
                    const hasPhotos = photos && photos.length > 0;
                    const hasFiles = files && files.length > 0;
                    const hasAttachments = hasPhotos || hasFiles;
                    const hasText = !!noteText;
                    const attachmentCount = (photos?.length || 0) + (files?.length || 0);

                    // Helper function to truncate note preview
                    const getNotePreview = (text: string): string => {
                        // Remove newlines and extra spaces, then truncate
                        const cleaned = text.replace(/\s+/g, ' ').trim();
                        if (cleaned.length <= 50) return cleaned;
                        return cleaned.substring(0, 50).trim() + '...';
                    };

                    return (
                        <section className="pt-6 mb-5">
                            <div className="rounded-xl overflow-hidden bg-white dark:bg-[#1c1c1e] border border-[#e5e5e5] dark:border-transparent">
                                {/* Notes Row */}
                                <button
                                    onClick={() => router.push(`/items/${id}/notes`)}
                                    className="w-full flex items-center justify-between px-4 py-[14px] transition-colors duration-200 hover:bg-[#e5e5ea] dark:hover:bg-[#3a3a3c] active:bg-[#e5e5ea] dark:active:bg-[#3a3a3c]"
                                    style={{
                                        minHeight: '50px',
                                        borderTopLeftRadius: '12px',
                                        borderTopRightRadius: '12px'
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
                                                className="flex-shrink-0"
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
                                                stroke="#007aff"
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
                                            {hasText ? (
                                                <>
                                                    <div
                                                        style={{
                                                            fontSize: '15px',
                                                            fontWeight: 400,
                                                            color: '#1a1a1a',
                                                            marginBottom: '2px'
                                                        }}
                                                        className="dark:!text-white"
                                                    >
                                                        Notes
                                                    </div>
                                                    <div
                                                        style={{
                                                            fontSize: '13px',
                                                            color: '#999999',
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis'
                                                        }}
                                                    >
                                                        {getNotePreview(noteText)}
                                                    </div>
                                                </>
                                            ) : (
                                                <div
                                                    style={{
                                                        fontSize: '15px',
                                                        fontWeight: 400,
                                                        color: '#007aff'
                                                    }}
                                                >
                                                    Add Note
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Chevron */}
                                    <ChevronRight
                                        size={18}
                                        className="flex-shrink-0 ml-3"
                                        style={{ color: '#c7c7cc' }}
                                    />
                                </button>

                                {/* Separator */}
                                <div
                                    className="h-[0.5px] bg-[#e5e5e5] dark:bg-[rgba(255,255,255,0.1)]"
                                />

                                {/* Photos & Files Row */}
                                <button
                                    onClick={() => hasAttachments ? router.push(`/items/${id}/attachments`) : handlePhotosAndFilesClick()}
                                    className="w-full flex items-center justify-between px-4 py-[14px] transition-colors duration-200 hover:bg-[#e5e5ea] dark:hover:bg-[#3a3a3c] active:bg-[#e5e5ea] dark:active:bg-[#3a3a3c]"
                                    style={{
                                        minHeight: '50px',
                                        borderBottomLeftRadius: '12px',
                                        borderBottomRightRadius: '12px'
                                    }}
                                    aria-label={hasAttachments ? 'View photos and files' : 'Add photos and files'}
                                >
                                    <div className="flex items-center gap-3 flex-1 min-w-0">
                                        {/* Icon */}
                                        {hasAttachments ? (
                                            <svg
                                                width="20"
                                                height="20"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                className="flex-shrink-0"
                                                style={{ opacity: 0.6 }}
                                            >
                                                <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                        ) : (
                                            <svg
                                                width="20"
                                                height="20"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="#007aff"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                className="flex-shrink-0"
                                            >
                                                <path d="M12 4v16m8-8H4" />
                                            </svg>
                                        )}

                                        {/* Label */}
                                        <div
                                            style={{
                                                fontSize: '15px',
                                                fontWeight: hasAttachments ? 400 : 400,
                                                color: hasAttachments ? '#1a1a1a' : '#007aff'
                                            }}
                                            className={hasAttachments ? "dark:!text-white" : ""}
                                        >
                                            {hasAttachments ? 'Photos & Files' : 'Add Photos & Files'}
                                        </div>
                                    </div>

                                    {/* Count Badge and Chevron */}
                                    <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                                        {hasAttachments && (
                                            <span
                                                style={{
                                                    fontSize: '13px',
                                                    fontWeight: 600,
                                                    color: '#8e8e93',
                                                    backgroundColor: 'rgba(142, 142, 147, 0.2)',
                                                    padding: '3px 8px',
                                                    borderRadius: '10px'
                                                }}
                                            >
                                                {attachmentCount}
                                            </span>
                                        )}
                                        <ChevronRight
                                            size={18}
                                            style={{ color: '#c7c7cc' }}
                                        />
                                    </div>
                                </button>
                            </div>
                        </section>
                    );
                })()}

                {/* History Section */}
                <section className="pb-24">
                    <h3 className="text-xl font-semibold text-black dark:text-white mb-4">
                        History
                    </h3>

                    {logs.length === 0 ? (
                        <div className="text-center py-12 rounded-2xl border-2 border-dashed border-border-color dark:border-border-color">
                            <p className="text-sm text-text-secondary dark:text-text-secondary">No history yet</p>
                            <p className="text-xs text-text-tertiary mt-1">Record your first entry above</p>
                        </div>
                    ) : (
                        <HistoryList logs={logs} category={category} onLogUpdate={() => reloadLogsForItem(id)} onLogClick={handleLogClick} />
                    )}
                </section>

                {/* Floating Action Button (FAB) */}
                {
                    !isAnyModalOpen ? (
                        <button
                            onClick={handleDone}
                            className={`fixed z-10 flex items-center justify-center transition-all cursor-pointer ${fabBouncing ? 'animate-fab-success' : ''}`}
                            style={{
                                bottom: 'calc(32px + env(safe-area-inset-bottom, 0px))',
                                right: '32px',
                                width: '56px',
                                height: '56px',
                                borderRadius: '50%',
                                background: 'var(--accent-green)',
                                boxShadow: '0 4px 12px rgba(48, 209, 88, 0.4)',
                                zIndex: 999
                            }}
                            onMouseEnter={(e) => {
                                // Don't apply hover transform during animation
                                if (fabBouncing) return;
                                e.currentTarget.style.transform = 'scale(1.05)';
                                e.currentTarget.style.boxShadow = '0 6px 16px rgba(48, 209, 88, 0.5)';
                            }}
                            onMouseLeave={(e) => {
                                // Don't apply hover transform during animation
                                if (fabBouncing) return;
                                e.currentTarget.style.transform = 'scale(1)';
                                e.currentTarget.style.boxShadow = '0 4px 12px rgba(48, 209, 88, 0.4)';
                            }}
                            onMouseDown={(e) => {
                                // Don't apply press transform during animation
                                if (fabBouncing) return;
                                e.currentTarget.style.transform = 'scale(0.95)';
                            }}
                            onMouseUp={(e) => {
                                // Don't apply release transform during animation
                                if (fabBouncing) return;
                                e.currentTarget.style.transform = 'scale(1.05)';
                            }}
                        >
                            <Check size={28} color="white" />
                        </button>
                    ) : null
                }
            </main >

            {/* Toast */}
            {
                toastMessage && (
                    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 px-6 py-3 rounded-xl bg-black/80 dark:bg-white/90 text-white dark:text-black text-sm font-medium z-50 animate-fade-in">
                        {toastMessage}
                    </div>
                )
            }

            {/* Edit Log Modal */}
            <EditLogModal
                isOpen={!!editingLog}
                onClose={() => setEditingLog(null)}
                log={editingLog}
                onSave={handleSaveLog}
                onDelete={handleDeleteLog}
                onShowToast={(message) => {
                    setToastMessage(message);
                    setTimeout(() => setToastMessage(null), 2000);
                }}
                onPhotoPreview={handleLogPhotoPreview}
                onFilePreview={handleFilePreview}
            />

            {/* Edit Item Sheet */}
            <EditItemSheet
                isOpen={isEditSheetOpen}
                onClose={() => setIsEditSheetOpen(false)}
                itemId={id}
                initialTitle={item.title}
                initialCategoryId={item.categoryId}
                initialReminder={item.reminder}
                lastDoneDate={lastLog?.date || null}
                onSave={() => {
                    reloadItems();
                }}
                onCategoryCreated={reloadCategories}
            />

            {/* Add Detail Modal */}
            <AddNoteModal
                isOpen={isNoteModalOpen}
                onClose={() => setIsNoteModalOpen(false)}
                initialText={''}
                onSave={handleSaveNote}
                onShowToast={(message) => {
                    setToastMessage(message);
                    setTimeout(() => setToastMessage(null), 2000);
                }}
            />

            {/* Edit Details Modal */}
            <EditNotesModal
                isOpen={isEditNotesModalOpen}
                onClose={() => setIsEditNotesModalOpen(false)}
                initialText={item.notes?.text || ''}
                onSave={handleSaveNote}
                onShowToast={(message) => {
                    setToastMessage(message);
                    setTimeout(() => setToastMessage(null), 2000);
                }}
                photos={item.notes?.photos || []}
                onAddPhotosAndFiles={handlePhotosAndFilesClick}
                onRemovePhoto={handleRemovePhoto}
                files={item.notes?.files || []}
                onRemoveFile={handleRemoveFile}
                onPhotoPreview={handlePhotoPreview}
                onFilePreview={handleFilePreview}
            />

            {/* Hidden file input for photos and files */}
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

        </div >
    );
}

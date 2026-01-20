'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams } from 'next/navigation';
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
import { getCategoryColors } from '@/lib/colorUtils';
import { fileToBase64, compressImage } from '@/lib/imageUtils';
import Link from 'next/link';
import { Pencil, ChevronRight, RotateCcw, Check } from 'lucide-react';

export default function ItemDetailPage() {
    const { id } = useParams<{ id: string }>();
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

    // Max photos and files per task
    const MAX_PHOTOS = 6;
    const MAX_FILES = 3;


    const item = items.find(i => i.id === id);
    const category = categories.find(c => c.id === item?.categoryId);
    const lastLog = logs[0]; // logs are sorted desc by date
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

    const handleSaveLog = async (date: string, note?: string) => {
        if (!editingLog) return;
        await logsRepo.update(editingLog.id, { date, note });
        await itemService.syncItemNextDue(id);
        reloadItems();
        reloadLogsForItem(id);
    };

    const handleDone = async () => {
        if (!item) return;
        
        // Trigger FAB bounce animation immediately
        setFabBouncing(true);
        
        // If completed today, undo by deleting the last log
        if (daysAgo === 0 && lastLog) {
            await itemService.deleteLog(item.id, lastLog.id);
            
            // Use requestAnimationFrame to ensure DOM is ready before triggering animation
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    setCardPulseAnimation('undo');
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
            }, 400);
        } else {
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
        }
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
                        <Link href="/" className="text-[15px] font-semibold text-primary-blue">
                            ← Back
                        </Link>
                        <button
                            onClick={() => setIsEditSheetOpen(true)}
                            className="flex items-center justify-center min-w-[44px] min-h-[44px] text-text-secondary dark:text-text-secondary hover:text-text-primary dark:hover:text-white transition-colors"
                        >
                            <Pencil size={20} />
                        </button>
                    </div>

                    <div className="flex justify-between items-start">
                        <div className="flex-1 min-w-0 pr-4">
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
                            className={`w-full mt-5 p-4 rounded-2xl bg-white dark:bg-[#1c1c1e] border border-border-color dark:border-border-color text-left cursor-pointer transition-colors hover:opacity-90 active:opacity-70 ${
                                cardPulseAnimation === 'done' ? 'animate-card-pulse' : 
                                cardPulseAnimation === 'undo' ? 'animate-card-undo' : ''
                            }`}
                            aria-label="Edit interval"
                        >
                            {/* Top Row: Interval Text + Chevron */}
                            <div className="flex items-center justify-between gap-3">
                                <p className="text-[24px] font-bold leading-[1.2] text-black dark:text-white mb-3">
                                    {formatIntervalDisplay()}
                                </p>
                                <ChevronRight 
                                    size={20} 
                                    className="text-[#636366] flex-shrink-0 opacity-50"
                                    style={{ fontWeight: 600 }}
                                />
                            </div>

                            {/* Status Badge */}
                            {taskStatus && (
                                <div className="mb-4">
                                    <span
                                        className={`inline-block px-3 py-1.5 rounded-lg text-[13px] font-semibold whitespace-nowrap status-pill-animated ${getStatusPillClass(taskStatus.color)}`}
                                    >
                                        {taskStatus.statusText}
                                    </span>
                                </div>
                            )}

                            {/* Divider */}
                            <div className="h-px my-0 bg-[rgba(0,0,0,0.1)] dark:bg-[rgba(255,255,255,0.1)]" />

                            {/* Date Row */}
                            <div className="flex justify-between gap-4 mt-[14px]">
                                {/* Last Date Column */}
                                <div className="flex flex-col gap-0.5">
                                    <span className="text-[11px] uppercase tracking-[0.3px] font-medium text-[#999] dark:text-[#666]">
                                        LAST
                                    </span>
                                    <span className="text-[14px] font-normal text-black dark:text-white">
                                        {lastLog ? formatFooterDate(lastLog.date) : '—'}
                                    </span>
                                </div>

                                {/* Due Date Column */}
                                <div className="flex flex-col gap-0.5">
                                    <span className="text-[11px] uppercase tracking-[0.3px] font-medium text-[#999] dark:text-[#666]">
                                        DUE
                                    </span>
                                    <span className="text-[14px] font-normal text-black dark:text-white">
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
                        className="mt-5 mb-4 rounded-xl dark:bg-[rgba(255,255,255,0.05)] bg-[rgba(0,0,0,0.03)]"
                        style={{ padding: '16px' }}
                    >
                        {/* Label */}
                        <div
                            className="uppercase dark:text-[rgba(255,255,255,0.5)] text-[rgba(0,0,0,0.5)]"
                            style={{
                                fontSize: '13px',
                                fontWeight: 500,
                                letterSpacing: '0.5px',
                                marginBottom: '6px',
                            }}
                        >
                            LAST COMPLETED
                        </div>
                        
                        {/* Date */}
                        <div
                            className="dark:text-white text-black"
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
                            className="dark:text-[rgba(255,255,255,0.6)] text-[rgba(0,0,0,0.6)]"
                            style={{
                                fontSize: '15px',
                            }}
                        >
                            {daysAgo === 0 ? 'Today' : formatTimeAgo(daysAgo).toLowerCase()}
                        </div>
                    </div>
                )}

                {/* Combined Notes & Attachments Card */}
                {(() => {
                    const photos = item.notes?.photos;
                    const files = item.notes?.files;
                    const noteText = item.notes?.text;
                    const hasPhotos = photos && photos.length > 0;
                    const hasFiles = files && files.length > 0;
                    const hasAttachments = hasPhotos || hasFiles;
                    const hasText = !!noteText;

                    if (!hasText && !hasAttachments) return null;

                    return (
                        <section className="pt-6">
                            <button
                                onClick={() => setIsEditNotesModalOpen(true)}
                                className="w-full text-left"
                                style={{
                                    background: 'var(--bg-secondary)',
                                    borderRadius: '12px',
                                    padding: '16px',
                                    boxShadow: '0 1px 3px var(--shadow)',
                                    cursor: 'pointer'
                                }}
                            >
                                {/* Notes Section */}
                                {hasText ? (
                                    <>
                                        {/* Header */}
                                        <div className="flex items-center justify-between mb-3">
                                            <h3
                                                style={{
                                                    fontSize: '20px',
                                                    fontWeight: 600,
                                                    color: 'var(--text-primary)'
                                                }}
                                            >
                                                Notes
                                            </h3>
                                            <ChevronRight
                                                size={18}
                                                style={{
                                                    color: 'var(--text-tertiary)'
                                                }}
                                            />
                                        </div>
                                        {/* Content */}
                                        <p
                                            style={{
                                                fontSize: '16px',
                                                lineHeight: '1.5',
                                                color: 'var(--text-primary)',
                                                whiteSpace: 'pre-wrap',
                                                wordWrap: 'break-word'
                                            }}
                                        >
                                            {noteText}
                                        </p>
                                    </>
                                ) : hasAttachments ? (
                                    /* Add Note placeholder when no text but attachments exist */
                                    <div
                                        className="flex items-center gap-3 mb-4 p-3 rounded-xl transition-all hover:opacity-80
                                            bg-[rgba(0,0,0,0.02)] border border-[rgba(0,0,0,0.08)]
                                            dark:bg-[rgba(255,255,255,0.05)] dark:border-[rgba(255,255,255,0.1)]"
                                    >
                                        <Pencil
                                            size={20}
                                            className="text-[rgba(0,0,0,0.5)] dark:text-[rgba(255,255,255,0.6)]"
                                            style={{ flexShrink: 0 }}
                                        />
                                        <span
                                            className="text-[15px] font-medium text-[rgba(0,0,0,0.6)] dark:text-[rgba(255,255,255,0.7)]"
                                        >
                                            Add a note...
                                        </span>
                                    </div>
                                ) : null}

                                {/* Divider between notes and attachments */}
                                {hasText && hasAttachments && (
                                    <div className="h-px my-4 bg-[rgba(0,0,0,0.08)] dark:bg-[rgba(255,255,255,0.1)]" />
                                )}

                                {/* Attachments Section */}
                                {hasAttachments && (
                                    <>
                                        {/* Header */}
                                        <div className="flex items-center justify-between mb-3">
                                            <h3
                                                style={{
                                                    fontSize: '20px',
                                                    fontWeight: 600,
                                                    color: 'var(--text-primary)'
                                                }}
                                            >
                                                Attachments
                                            </h3>
                                            <ChevronRight
                                                size={18}
                                                style={{
                                                    color: 'var(--text-tertiary)'
                                                }}
                                            />
                                        </div>

                                        {/* Photo Grid */}
                                        {hasPhotos && (
                                            <div
                                                style={{
                                                    display: 'grid',
                                                    gridTemplateColumns: 'repeat(3, 1fr)',
                                                    gap: '8px',
                                                    marginBottom: hasFiles ? '12px' : '0'
                                                }}
                                            >
                                                {photos?.map((photo, index) => (
                                                    <div
                                                        key={index}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handlePhotoPreview(photo, index);
                                                        }}
                                                        style={{
                                                            aspectRatio: '1',
                                                            borderRadius: '8px',
                                                            background: 'var(--bg-tertiary)',
                                                            overflow: 'hidden',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        <img
                                                            src={photo}
                                                            alt={`Photo ${index + 1}`}
                                                            style={{
                                                                width: '100%',
                                                                height: '100%',
                                                                objectFit: 'cover'
                                                            }}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Files List */}
                                        {hasFiles && (
                                            <div className="space-y-2">
                                                {files?.map((file) => (
                                                    <div
                                                        key={file.id}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleFilePreview(file);
                                                        }}
                                                        className="flex items-center gap-3"
                                                        style={{
                                                            padding: '12px',
                                                            background: 'var(--bg-tertiary)',
                                                            borderRadius: '8px',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        <div className="flex-shrink-0">
                                                            {getFileIcon(file.type)}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div
                                                                style={{
                                                                    fontSize: '15px',
                                                                    fontWeight: 500,
                                                                    color: 'var(--text-primary)',
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis',
                                                                    whiteSpace: 'nowrap'
                                                                }}
                                                            >
                                                                {file.name}
                                                            </div>
                                                            <div
                                                                style={{
                                                                    fontSize: '13px',
                                                                    color: 'var(--text-secondary)',
                                                                    marginTop: '2px'
                                                                }}
                                                            >
                                                                {formatFileSize(file.size)}
                                                            </div>
                                                        </div>
                                                        <ChevronRight
                                                            size={18}
                                                            style={{
                                                                color: 'var(--text-tertiary)',
                                                                flexShrink: 0
                                                            }}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </>
                                )}
                            </button>
                        </section>
                    );
                })()}

                {/* Empty State - Show action buttons when no notes or attachments */}
                {!item.notes?.text && (!item.notes?.photos || item.notes.photos.length === 0) && (!item.notes?.files || item.notes.files.length === 0) && (
                    <section className="pt-6">
                        <div className="rounded-xl p-4 flex gap-3" style={{ background: 'var(--bg-secondary)' }}>
                            {/* Note Button */}
                            <button
                                onClick={() => setIsNoteModalOpen(true)}
                                className="flex-1 flex flex-col items-center p-3 rounded-xl transition-all
                                    bg-[rgba(0,0,0,0.02)] border border-[rgba(0,0,0,0.08)]
                                    dark:bg-[rgba(255,255,255,0.05)] dark:border-[rgba(255,255,255,0.1)]
                                    hover:opacity-80 active:scale-[0.98]"
                            >
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                                    className="stroke-[rgba(0,0,0,0.5)] dark:stroke-[rgba(255,255,255,0.6)]">
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                </svg>
                                <span className="mt-2 text-[13px] font-medium text-[rgba(0,0,0,0.6)] dark:text-[rgba(255,255,255,0.7)]">Note</span>
                            </button>
                            {/* Photos & Files Button */}
                            <button
                                onClick={handlePhotosAndFilesClick}
                                className="flex-1 flex flex-col items-center p-3 rounded-xl transition-all
                                bg-[rgba(0,0,0,0.02)] border border-[rgba(0,0,0,0.08)]
                                dark:bg-[rgba(255,255,255,0.05)] dark:border-[rgba(255,255,255,0.1)]
                                hover:opacity-80 active:scale-[0.98]">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                                    className="stroke-[rgba(0,0,0,0.5)] dark:stroke-[rgba(255,255,255,0.6)]">
                                    <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
                                </svg>
                                <span className="mt-2 text-[13px] font-medium text-[rgba(0,0,0,0.6)] dark:text-[rgba(255,255,255,0.7)]">Photos & Files</span>
                            </button>
                        </div>
                    </section>
                )}

                {/* Separator */}
                <div className="h-px my-4 bg-[rgba(0,0,0,0.08)] dark:bg-[rgba(255,255,255,0.1)]" />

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
                        <HistoryList logs={logs} onLogUpdate={() => reloadLogsForItem(id)} onLogClick={handleLogClick} />
                    )}
                </section>

                {/* Floating Action Button (FAB) */}
                <button
                    onClick={handleDone}
                    className={`fixed z-10 flex items-center justify-center transition-all cursor-pointer ${fabBouncing ? 'animate-fab-success' : ''}`}
                    style={{
                        bottom: '24px',
                        right: '24px',
                        width: '56px',
                        height: '56px',
                        borderRadius: '50%',
                        background: daysAgo === 0 && lastLog ? 'var(--bg-tertiary)' : 'var(--accent-green)',
                        boxShadow: daysAgo === 0 && lastLog 
                            ? '0 4px 12px var(--shadow)' 
                            : '0 4px 12px rgba(48, 209, 88, 0.4)',
                        zIndex: 10
                    }}
                    onMouseEnter={(e) => {
                        // Don't apply hover transform during animation
                        if (fabBouncing) return;
                        if (daysAgo !== 0 || !lastLog) {
                            e.currentTarget.style.transform = 'scale(1.05)';
                            e.currentTarget.style.boxShadow = '0 6px 16px rgba(48, 209, 88, 0.5)';
                        }
                    }}
                    onMouseLeave={(e) => {
                        // Don't apply hover transform during animation
                        if (fabBouncing) return;
                        if (daysAgo !== 0 || !lastLog) {
                            e.currentTarget.style.transform = 'scale(1)';
                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(48, 209, 88, 0.4)';
                        }
                    }}
                    onMouseDown={(e) => {
                        // Don't apply press transform during animation
                        if (fabBouncing) return;
                        e.currentTarget.style.transform = 'scale(0.95)';
                    }}
                    onMouseUp={(e) => {
                        // Don't apply release transform during animation
                        if (fabBouncing) return;
                        if (daysAgo !== 0 || !lastLog) {
                            e.currentTarget.style.transform = 'scale(1.05)';
                        } else {
                            e.currentTarget.style.transform = 'scale(1)';
                        }
                    }}
                >
                    {daysAgo === 0 && lastLog ? (
                        <RotateCcw 
                            size={28} 
                            className="text-black dark:text-white"
                        />
                    ) : (
                        <Check size={28} color="white" />
                    )}
                </button>
            </main>

            {/* Toast */}
            {toastMessage && (
                <div className="fixed bottom-24 left-1/2 -translate-x-1/2 px-6 py-3 rounded-xl bg-black/80 dark:bg-white/90 text-white dark:text-black text-sm font-medium z-50 animate-fade-in">
                    {toastMessage}
                </div>
            )}

            {/* Edit Log Modal */}
            <EditLogModal
                isOpen={!!editingLog}
                onClose={() => setEditingLog(null)}
                log={editingLog}
                onSave={handleSaveLog}
                onDelete={handleDeleteLog}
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

        </div>
    );
}

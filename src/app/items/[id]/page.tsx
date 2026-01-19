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

const VoiceRecordingModal = dynamic(
    () => import('@/components/VoiceRecordingModal').then(m => ({ default: m.VoiceRecordingModal })),
    { ssr: false }
);

const VoiceSummaryModal = dynamic(
    () => import('@/components/VoiceSummaryModal').then(m => ({ default: m.VoiceSummaryModal })),
    { ssr: false }
);

const PhotoPickerModal = dynamic(
    () => import('@/components/PhotoPickerModal').then(m => ({ default: m.PhotoPickerModal })),
    { ssr: false }
);
import { logsRepo } from '@/lib/storage/logsRepo';
import { itemsRepo } from '@/lib/storage/itemsRepo';
import { itemService } from '@/lib/storage/itemService';
import { getTodayDateString, diffDaysDateOnly, parseDateOnly, intervalToDays, calculateIntervalProgress, formatNextDue, formatIntervalUnit, formatTimeAgo, daysUntilDue, getItemColor, getTaskStatus, getStatusPillClass } from '@/lib/dateUtils';
import { LogEntry } from '@/lib/types';
import { getCategoryColors } from '@/lib/colorUtils';
import Link from 'next/link';
import { Pencil, ChevronRight } from 'lucide-react';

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
    const [isRecordingModalOpen, setIsRecordingModalOpen] = useState(false);
    const [isVoiceSummaryModalOpen, setIsVoiceSummaryModalOpen] = useState(false);
    const [isPhotoPickerOpen, setIsPhotoPickerOpen] = useState(false);

    // Ref for auto-stop recording timeout
    const autoStopTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Placeholder text for voice recording demo
    const PLACEHOLDER_VOICE_SUMMARY = "Water pressure in kitchen has been lower than usual. May need to check main line after replacing filter. Consider calling plumber if issue persists.";

    // Max photos per task
    const MAX_PHOTOS = 6;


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
        await itemService.completeItem(item.id);
        reloadItems();
        reloadLogsForItem(id);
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

    // Clean up auto-stop timeout on unmount
    useEffect(() => {
        return () => {
            if (autoStopTimeoutRef.current) {
                clearTimeout(autoStopTimeoutRef.current);
            }
        };
    }, []);

    // Voice recording handlers
    const handleSpeakClick = () => {
        setIsRecordingModalOpen(true);
        // Auto-stop after 2 seconds for placeholder functionality
        autoStopTimeoutRef.current = setTimeout(() => {
            setIsRecordingModalOpen(false);
            setIsVoiceSummaryModalOpen(true);
        }, 2000);
    };

    const handleStopRecording = () => {
        // Clear auto-stop timeout when manually stopping
        if (autoStopTimeoutRef.current) {
            clearTimeout(autoStopTimeoutRef.current);
            autoStopTimeoutRef.current = null;
        }
        setIsRecordingModalOpen(false);
        setIsVoiceSummaryModalOpen(true);
    };

    const handleSaveVoiceSummary = async (text: string) => {
        if (!item) return;
        const currentSummaries = item.notes?.voiceSummaries || [];
        await itemsRepo.update(id, {
            notes: {
                ...item.notes,
                voiceSummaries: [...currentSummaries, text.trim()]
            }
        });
        reloadItems();
    };

    const handleRemoveVoiceSummary = async (index: number) => {
        if (!item) return;
        const currentSummaries = item.notes?.voiceSummaries || [];
        const updatedSummaries = currentSummaries.filter((_, i) => i !== index);
        await itemsRepo.update(id, {
            notes: {
                ...item.notes,
                voiceSummaries: updatedSummaries.length > 0 ? updatedSummaries : undefined
            }
        });
        reloadItems();
    };

    // Photo handlers
    const handlePhotoClick = () => {
        const currentPhotos = item?.notes?.photos || [];
        if (currentPhotos.length >= MAX_PHOTOS) {
            setToastMessage(`Maximum ${MAX_PHOTOS} photos allowed`);
            setTimeout(() => setToastMessage(null), 2000);
            return;
        }
        setIsPhotoPickerOpen(true);
    };

    const handleSelectPhoto = async (source: 'camera' | 'library') => {
        if (!item) return;
        const currentPhotos = item.notes?.photos || [];

        // Check limit again
        if (currentPhotos.length >= MAX_PHOTOS) {
            setToastMessage(`Maximum ${MAX_PHOTOS} photos allowed`);
            setTimeout(() => setToastMessage(null), 2000);
            setIsPhotoPickerOpen(false);
            return;
        }

        // Generate placeholder image
        const photoNumber = currentPhotos.length + 1;
        const placeholderPhoto = `data:image/svg+xml,<svg width="72" height="72" xmlns="http://www.w3.org/2000/svg"><rect width="72" height="72" fill="%23333"/><text x="36" y="36" text-anchor="middle" dominant-baseline="middle" fill="%23999" font-size="12">Photo ${photoNumber}</text></svg>`;

        await itemsRepo.update(id, {
            notes: {
                ...item.notes,
                photos: [...currentPhotos, placeholderPhoto]
            }
        });
        reloadItems();
        setIsPhotoPickerOpen(false);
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
                        <>
                            {/* Top Card - Clickable Interval Display */}
                            <button
                                onClick={() => setIsEditSheetOpen(true)}
                                className="w-full mt-5 mb-3 p-4 rounded-2xl bg-white dark:bg-[#1c1c1e] border border-border-color dark:border-border-color text-left cursor-pointer transition-colors hover:opacity-90 active:opacity-80"
                                aria-label="Edit interval"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[24px] font-bold leading-[1.2] text-black dark:text-white mb-2">
                                            {formatIntervalDisplay()}
                                        </p>
                                        {taskStatus && (
                                            <span
                                                className={`inline-block px-3 py-1.5 rounded-lg text-[13px] font-semibold whitespace-nowrap ${getStatusPillClass(taskStatus.color)}`}
                                            >
                                                {taskStatus.statusText}
                                            </span>
                                        )}
                                    </div>
                                    <ChevronRight 
                                        size={20} 
                                        className="text-[#636366] flex-shrink-0 mt-1"
                                        style={{ fontWeight: 600 }}
                                    />
                                </div>
                            </button>

                            {/* Bottom Card - Date Information */}
                            <div className="p-4 rounded-2xl bg-white dark:bg-[#1c1c1e] border border-border-color dark:border-border-color">
                                <div className="flex justify-between gap-4">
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
                            </div>
                        </>
                    )}
                </div>
            </header>

            <main className="flex-1 px-5">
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
                            {formatTimeAgo(daysAgo).toLowerCase()}
                        </div>
                    </div>
                )}

                {/* Action Button */}
                <section className="pt-6 pb-0">
                    {daysAgo === 0 && lastLog ? (
                        <div className="w-full py-[14px] bg-transparent text-text-secondary dark:text-text-secondary rounded-xl text-base font-medium flex items-center justify-center gap-2">
                            <span className="text-2xl text-[#10b981]">✓</span>
                            Completed today
                        </div>
                    ) : (
                        <button
                            onClick={handleDone}
                            className="w-full p-[14px] rounded-xl text-base font-semibold transition-all cursor-pointer
                                bg-[rgba(52,199,89,0.1)] border border-[rgba(52,199,89,0.25)] text-[#28A745]
                                dark:bg-[rgba(52,199,89,0.15)] dark:border-[rgba(52,199,89,0.3)] dark:text-[#34C759]
                                hover:opacity-90 active:scale-[0.98]"
                        >
                            Mark Complete
                        </button>
                    )}
                </section>

                {/* Details Section */}
                <section className="pt-8">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-semibold text-black dark:text-white">
                            Details
                        </h3>
                        {(item.notes?.text || (item.notes?.voiceSummaries && item.notes.voiceSummaries.length > 0) || (item.notes?.photos && item.notes.photos.length > 0)) && (
                            <button
                                onClick={() => setIsEditNotesModalOpen(true)}
                                className="text-[15px] font-medium text-[#0A84FF]"
                            >
                                Edit
                            </button>
                        )}
                    </div>

                    {(item.notes?.text || (item.notes?.voiceSummaries && item.notes.voiceSummaries.length > 0) || (item.notes?.photos && item.notes.photos.length > 0)) ? (
                        /* Notes Content - shown when notes exist */
                        <div className="space-y-3">
                            {/* Text Note Card */}
                            {item.notes?.text && (
                                <div
                                    className="bg-[rgba(0,0,0,0.03)] dark:bg-[rgba(255,255,255,0.05)]"
                                    style={{
                                        borderRadius: '12px',
                                        padding: '16px'
                                    }}
                                >
                                    <p
                                        className="text-[rgba(0,0,0,0.85)] dark:text-[rgba(255,255,255,0.85)]"
                                        style={{
                                            fontSize: '15px',
                                            lineHeight: '1.5',
                                            wordWrap: 'break-word',
                                            whiteSpace: 'pre-wrap'
                                        }}
                                    >
                                        {item.notes.text}
                                    </p>
                                </div>
                            )}

                            {/* Voice Summaries */}
                            {item.notes?.voiceSummaries?.map((summary, index) => (
                                <div
                                    key={index}
                                    className="bg-[rgba(255,255,255,0.08)] dark:bg-[rgba(255,255,255,0.08)]"
                                    style={{
                                        borderRadius: '8px',
                                        padding: '12px'
                                    }}
                                >
                                    <div className="flex gap-[10px] items-start">
                                        {/* Mic Icon */}
                                        <svg
                                            width="18"
                                            height="18"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="rgba(255, 255, 255, 0.6)"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="flex-shrink-0"
                                            style={{ marginTop: '2px' }}
                                        >
                                            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                                            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                                            <line x1="12" y1="19" x2="12" y2="23" />
                                            <line x1="8" y1="23" x2="16" y2="23" />
                                        </svg>
                                        <p
                                            className="flex-1 text-[rgba(255,255,255,0.85)]"
                                            style={{
                                                fontSize: '14px',
                                                lineHeight: '1.4'
                                            }}
                                        >
                                            {summary}
                                        </p>
                                    </div>
                                </div>
                            ))}

                            {/* Photos Display */}
                            {item.notes?.photos && item.notes.photos.length > 0 && (
                                <div style={{ marginTop: '12px' }}>
                                    <div
                                        style={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(3, 1fr)',
                                            gap: '8px'
                                        }}
                                    >
                                        {item.notes.photos.map((photo, index) => (
                                            <div
                                                key={index}
                                                className="bg-[rgba(255,255,255,0.1)] dark:bg-[rgba(255,255,255,0.1)]"
                                                style={{
                                                    width: '72px',
                                                    height: '72px',
                                                    borderRadius: '8px',
                                                    overflow: 'hidden'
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
                                </div>
                            )}
                        </div>
                    ) : (
                        /* Action Buttons - shown when no notes */
                        <div className="rounded-xl p-4 flex gap-2 bg-[rgba(0,0,0,0.03)] dark:bg-[rgba(255,255,255,0.05)]">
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
                            {/* Speak Button */}
                            <button
                                onClick={handleSpeakClick}
                                className="flex-1 flex flex-col items-center p-3 rounded-xl transition-all relative
                                bg-[rgba(0,0,0,0.02)] border border-[rgba(0,0,0,0.08)]
                                dark:bg-[rgba(255,255,255,0.05)] dark:border-[rgba(255,255,255,0.1)]
                                hover:opacity-80 active:scale-[0.98]">
                                <div className="relative">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                                        className="stroke-[rgba(0,0,0,0.5)] dark:stroke-[rgba(255,255,255,0.6)]">
                                        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                                        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                                        <line x1="12" y1="19" x2="12" y2="23" />
                                        <line x1="8" y1="23" x2="16" y2="23" />
                                    </svg>
                                    {/* Gold Sparkle */}
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="#FFD60A" className="absolute -top-1 -right-1">
                                        <polygon points="12,2 15,9 22,9 17,14 19,22 12,17 5,22 7,14 2,9 9,9" />
                                    </svg>
                                </div>
                                <span className="mt-2 text-[13px] font-medium text-[rgba(0,0,0,0.6)] dark:text-[rgba(255,255,255,0.7)]">Speak</span>
                            </button>
                            {/* Photo Button */}
                            <button
                                onClick={handlePhotoClick}
                                className="flex-1 flex flex-col items-center p-3 rounded-xl transition-all
                                bg-[rgba(0,0,0,0.02)] border border-[rgba(0,0,0,0.08)]
                                dark:bg-[rgba(255,255,255,0.05)] dark:border-[rgba(255,255,255,0.1)]
                                hover:opacity-80 active:scale-[0.98]">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                                    className="stroke-[rgba(0,0,0,0.5)] dark:stroke-[rgba(255,255,255,0.6)]">
                                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                    <circle cx="8.5" cy="8.5" r="1.5" />
                                    <polyline points="21 15 16 10 5 21" />
                                </svg>
                                <span className="mt-2 text-[13px] font-medium text-[rgba(0,0,0,0.6)] dark:text-[rgba(255,255,255,0.7)]">Photo</span>
                            </button>
                        </div>
                    )}
                </section>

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
                voiceSummaries={item.notes?.voiceSummaries || []}
                onAddVoiceSummary={handleSpeakClick}
                onRemoveVoiceSummary={handleRemoveVoiceSummary}
                photos={item.notes?.photos || []}
                onAddPhoto={handlePhotoClick}
                onRemovePhoto={handleRemovePhoto}
            />

            {/* Voice Recording Modal */}
            <VoiceRecordingModal
                isOpen={isRecordingModalOpen}
                onClose={() => {
                    // Clear auto-stop timeout when closing modal
                    if (autoStopTimeoutRef.current) {
                        clearTimeout(autoStopTimeoutRef.current);
                        autoStopTimeoutRef.current = null;
                    }
                    setIsRecordingModalOpen(false);
                }}
                onStopRecording={handleStopRecording}
            />

            {/* Voice Summary Modal */}
            <VoiceSummaryModal
                isOpen={isVoiceSummaryModalOpen}
                onClose={() => setIsVoiceSummaryModalOpen(false)}
                initialText={PLACEHOLDER_VOICE_SUMMARY}
                onSave={handleSaveVoiceSummary}
            />

            {/* Photo Picker Modal */}
            <PhotoPickerModal
                isOpen={isPhotoPickerOpen}
                onClose={() => setIsPhotoPickerOpen(false)}
                onSelectPhoto={handleSelectPhoto}
            />
        </div>
    );
}

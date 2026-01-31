import { LogEntry, Category } from '@/lib/types';
import { diffDaysDateOnly, formatInterval, parseDateOnly, getTodayDateString, formatTimeAgo } from '@/shared/utils/dateUtils';
import { logsRepo } from '@/lib/storage/logsRepo';
import { getCategoryColors } from '@/shared/utils/colorUtils';
import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface HistoryListProps {
    logs: LogEntry[];
    category?: Category | null;
    onLogUpdate: () => void;
    onLogClick?: (log: LogEntry) => void;
}

/**
 * Formats note text by placing bullet points on new lines
 * @param noteText - The original note text
 * @returns Formatted text with bullets on separate lines
 */
function formatNoteWithBullets(noteText: string): string {
    if (!noteText || !noteText.trim()) return noteText;

    // Split by bullet character, but preserve the bullet in the split
    const parts = noteText.split('•');

    // If no bullets found, return original text
    if (parts.length === 1) return noteText.trim();

    // Process each part
    const formattedParts: string[] = [];

    parts.forEach((part, index) => {
        const trimmed = part.trim();
        if (!trimmed) return; // Skip empty parts

        // First part might not have a bullet prefix (if text starts before first bullet)
        if (index === 0 && !noteText.trim().startsWith('•')) {
            formattedParts.push(trimmed);
        } else {
            // Add bullet prefix for subsequent parts
            formattedParts.push(`• ${trimmed}`);
        }
    });

    return formattedParts.join('\n');
}

/**
 * Component to display a note with bullet formatting and 5-line truncation
 */
function NoteDisplay({ note }: { note: string }) {
    const formattedNote = formatNoteWithBullets(note);

    return (
        <div className="mt-2">
            <div
                className="text-sm text-text-secondary dark:text-text-secondary italic line-clamp-5 whitespace-pre-line"
                style={{
                    lineHeight: '1.2',
                }}
            >
                {formattedNote}
            </div>
        </div>
    );
}

/**
 * Formats time from ISO string to 12-hour format (e.g., "9:30 AM")
 */
function formatTimeFromISO(isoString: string): string {
    try {
        const date = new Date(isoString);
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    } catch {
        return '';
    }
}

export function HistoryList({ logs, category, onLogUpdate, onLogClick }: HistoryListProps) {
    const today = getTodayDateString();
    const [isDarkMode, setIsDarkMode] = useState(false);
    
    // Track initial log IDs to skip animation on first render
    const initialLogIds = useRef<Set<string> | null>(null);
    if (initialLogIds.current === null) {
        initialLogIds.current = new Set(logs.map(log => log.id));
    }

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

    // Get category color for timeline dots
    const categoryColor = category ? getCategoryColors(category.name, category.color, isDarkMode).color : '#0A84FF';

    // Group logs by date to determine if we need to show time
    const logsByDate = new Map<string, LogEntry[]>();
    logs.forEach(log => {
        const dateLogs = logsByDate.get(log.date) || [];
        dateLogs.push(log);
        logsByDate.set(log.date, dateLogs);
    });

    return (
        <div className="relative">
            <AnimatePresence initial={false}>
            {logs.map((log, index) => {
                const dateLogs = logsByDate.get(log.date) || [];
                const hasMultipleOnDate = dateLogs.length > 1;

                const formattedDate = parseDateOnly(log.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
                const formattedTime = hasMultipleOnDate ? formatTimeFromISO(log.createdAt) : '';
                const displayDate = hasMultipleOnDate ? `${formattedDate} at ${formattedTime}` : formattedDate;

                const isLast = index === logs.length - 1;

                // Calculate ago text using unified time formatting
                const daysAgo = diffDaysDateOnly(today, log.date);
                const agoText = daysAgo === 0 ? 'Today' : formatTimeAgo(daysAgo);

                // Only animate items that weren't present on initial render
                const isNewItem = !initialLogIds.current?.has(log.id);

                return (
                    <motion.div
                        key={log.id}
                        layout
                        initial={isNewItem ? { opacity: 0, y: -20, scale: 0.95 } : false}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 30,
                        }}
                        className="flex gap-4 mb-6 last:mb-0"
                    >
                        {/* Dot Container */}
                        <div className="relative flex flex-col items-center" style={{ width: 24 }}>
                            {/* Dot */}
                            <div
                                className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0"
                                style={{ backgroundColor: categoryColor }}
                            />
                            {/* Connecting Line */}
                            {!isLast && (
                                <div className="w-0.5 flex-1 mt-1 bg-[rgba(0,0,0,0.1)] dark:bg-[rgba(255,255,255,0.1)]" />
                            )}
                        </div>

                        {/* Content Card */}
                        <motion.div
                            initial={isNewItem ? { backgroundColor: 'rgba(46, 204, 113, 0.3)' } : false}
                            animate={isNewItem ? { backgroundColor: isDarkMode ? '#1c1c1e' : '#fafafa' } : undefined}
                            transition={isNewItem ? { duration: 0.6, ease: "easeOut" } : undefined}
                            className={`flex-1 p-3.5 rounded-xl cursor-pointer active:opacity-80 transition-opacity ${!isNewItem ? 'bg-[#fafafa] dark:bg-[#1c1c1e]' : ''}`}
                            onClick={() => onLogClick?.(log)}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="text-base font-semibold text-black dark:text-white">
                                        {displayDate}
                                    </span>
                                    {/* Attachment Indicators */}
                                    {((log.photos && log.photos.length > 0) || (log.files && log.files.length > 0)) && (
                                        <div className="flex items-center gap-1.5">
                                            {log.photos && log.photos.length > 0 && (
                                                <div className="flex items-center" title={`${log.photos.length} photo${log.photos.length > 1 ? 's' : ''}`}>
                                                    <svg
                                                        width="14"
                                                        height="14"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="2"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        className="text-black/40 dark:text-white/40"
                                                    >
                                                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                                        <circle cx="8.5" cy="8.5" r="1.5" />
                                                        <polyline points="21 15 16 10 5 21" />
                                                    </svg>
                                                </div>
                                            )}
                                            {log.files && log.files.length > 0 && (
                                                <div className="flex items-center" title={`${log.files.length} file${log.files.length > 1 ? 's' : ''}`}>
                                                    <svg
                                                        width="14"
                                                        height="14"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="2"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        className="text-black/40 dark:text-white/40"
                                                    >
                                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                                        <polyline points="14 2 14 8 20 8" />
                                                    </svg>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                                <span className="text-sm text-black/50 dark:text-white/50">
                                    {agoText}
                                </span>
                            </div>

                            {log.note && (
                                <NoteDisplay note={log.note} />
                            )}
                        </motion.div>
                    </motion.div>
                );
            })}
            </AnimatePresence>
        </div>
    );
}

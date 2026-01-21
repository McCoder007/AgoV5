import { LogEntry } from '@/lib/types';
import { diffDaysDateOnly, formatInterval, parseDateOnly, getTodayDateString, formatTimeAgo } from '@/lib/dateUtils';
import { logsRepo } from '@/lib/storage/logsRepo';
import { useRef, useEffect, useState } from 'react';

interface HistoryListProps {
    logs: LogEntry[];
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
 * Component to display a note with bullet formatting, 5-line truncation, and ellipses
 */
function NoteDisplay({ note }: { note: string }) {
    const textRef = useRef<HTMLDivElement>(null);
    const [isTruncated, setIsTruncated] = useState(false);
    
    const formattedNote = formatNoteWithBullets(note);
    
    useEffect(() => {
        if (textRef.current) {
            // Check if content is truncated by comparing scrollHeight to clientHeight
            // line-clamp limits clientHeight, but scrollHeight shows full content
            // Add a small buffer (3px) to account for rounding and line-clamp behavior
            const isOverflowing = textRef.current.scrollHeight > textRef.current.clientHeight + 3;
            setIsTruncated(isOverflowing);
        }
    }, [formattedNote]);
    
    return (
        <div className="mt-2">
            <div
                ref={textRef}
                className="text-sm text-text-secondary dark:text-text-secondary italic line-clamp-5 whitespace-pre-line"
                style={{
                    lineHeight: '1.2',
                }}
            >
                {formattedNote}
            </div>
            {isTruncated && (
                <span className="text-sm text-text-secondary dark:text-text-secondary italic">...</span>
            )}
        </div>
    );
}

export function HistoryList({ logs, onLogUpdate, onLogClick }: HistoryListProps) {
    const today = getTodayDateString();

    return (
        <div className="relative">
            {logs.map((log, index) => {
                const formattedDate = parseDateOnly(log.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
                const isLast = index === logs.length - 1;

                // Calculate ago text using unified time formatting
                const daysAgo = diffDaysDateOnly(today, log.date);
                const agoText = daysAgo === 0 ? 'Today' : formatTimeAgo(daysAgo);

                return (
                    <div key={log.id} className="flex gap-4 mb-6 last:mb-0">
                        {/* Dot Container */}
                        <div className="relative flex flex-col items-center" style={{ width: 24 }}>
                            {/* Dot */}
                            <div
                                className="w-2.5 h-2.5 rounded-full bg-[#0A84FF] mt-1.5 shrink-0"
                            />
                            {/* Connecting Line */}
                            {!isLast && (
                                <div className="w-0.5 flex-1 mt-1 bg-[rgba(0,0,0,0.1)] dark:bg-[rgba(255,255,255,0.1)]" />
                            )}
                        </div>

                        {/* Content Card */}
                        <div
                            className="flex-1 p-3.5 rounded-xl bg-[#f2f2f7] dark:bg-[#1c1c1e] cursor-pointer active:opacity-80 transition-opacity"
                            onClick={() => onLogClick?.(log)}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="text-base font-semibold text-black dark:text-white">
                                        {formattedDate}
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
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

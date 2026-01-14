import { LogEntry } from '@/lib/types';
import { diffDaysDateOnly, formatInterval, parseDateOnly, getTodayDateString } from '@/lib/dateUtils';
import { logsRepo } from '@/lib/storage/logsRepo';

interface HistoryListProps {
    logs: LogEntry[];
    onLogUpdate: () => void;
    onLogClick?: (log: LogEntry) => void;
}

export function HistoryList({ logs, onLogUpdate, onLogClick }: HistoryListProps) {
    const today = getTodayDateString();

    return (
        <div className="relative">
            {logs.map((log, index) => {
                const formattedDate = parseDateOnly(log.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
                const isLast = index === logs.length - 1;

                // Calculate ago text
                const daysAgo = diffDaysDateOnly(today, log.date);
                let agoText = '';
                if (daysAgo === 0) {
                    agoText = 'today';
                } else if (daysAgo === 1) {
                    agoText = '1d ago';
                } else if (daysAgo < 30) {
                    agoText = `${daysAgo}d ago`;
                } else if (daysAgo < 365) {
                    const months = Math.floor(daysAgo / 30);
                    agoText = `${months}mo ago`;
                } else {
                    const years = Math.floor(daysAgo / 365);
                    agoText = `${years}y ago`;
                }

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
                            className="flex-1 p-3.5 rounded-xl bg-[rgba(0,0,0,0.03)] dark:bg-[rgba(255,255,255,0.05)] cursor-pointer active:opacity-80 transition-opacity"
                            onClick={() => onLogClick?.(log)}
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-base font-semibold text-black dark:text-white">
                                    {formattedDate}
                                </span>
                                <span className="text-sm text-black/50 dark:text-white/50">
                                    {agoText}
                                </span>
                            </div>

                            {log.note && (
                                <p className="text-sm text-text-secondary dark:text-text-secondary italic mt-2">
                                    {log.note}
                                </p>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

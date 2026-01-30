/**
 * Date formatting utilities
 * Handles user-facing date and time displays
 */

import { IntervalUnit } from '@/lib/types';
import { parseDateOnly, getTodayDateString } from './parsing';

/**
 * Formats the "ago" string based on days difference.
 */
export function formatAgo(diffDays: number): string {
    if (diffDays < 0) return 'In the future';
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 365) return `${diffDays} days ago`;

    const years = Math.floor(diffDays / 365);
    const days = diffDays % 365;
    return `${years} year${years === 1 ? '' : 's'} ${days} day${days === 1 ? '' : 's'} ago`;
}

/**
 * Unified time formatting function that converts days to the appropriate unit
 * following consistent thresholds:
 * - 0-13 days: days
 * - 14-59 days: weeks
 * - 60-364 days: months
 * - 365+ days: years (no remaining days)
 *
 * @param days - Number of days (can be negative for overdue)
 * @param context - 'ago' for past events, 'left' for future events
 * @returns Formatted string like "5 days ago" or "3 weeks left"
 */
function formatTimeUnit(days: number, context: 'ago' | 'left'): string {
    const absDays = Math.abs(days);
    const suffix = context === 'ago' ? ' ago' : ' left';

    // Handle special cases
    if (absDays === 0) {
        return context === 'ago' ? 'Today' : 'Due today';
    }
    if (absDays === 1) {
        return context === 'ago' ? 'Yesterday' : '1 day left';
    }

    // 0-13 days: show as days
    if (absDays < 14) {
        return `${absDays} day${absDays !== 1 ? 's' : ''}${suffix}`;
    }

    // 14-59 days: show as weeks
    if (absDays < 60) {
        const weeks = Math.floor(absDays / 7);
        return `${weeks} week${weeks !== 1 ? 's' : ''}${suffix}`;
    }

    // 60-364 days: show as months
    if (absDays < 365) {
        const months = Math.floor(absDays / 30);
        return `${months} month${months !== 1 ? 's' : ''}${suffix}`;
    }

    // 365+ days: show as years (no remaining days)
    const years = Math.floor(absDays / 365);
    return `${years} year${years !== 1 ? 's' : ''}${suffix}`;
}

/**
 * Formats time for "ago" context (past events)
 * Uses unified thresholds for consistent unit selection.
 */
export function formatTimeAgo(days: number): string {
    if (days < 0) return 'In the future';
    return formatTimeUnit(days, 'ago');
}

/**
 * Formats time for "left" context (future events) or "overdue" (past due dates)
 * Uses unified thresholds for consistent unit selection.
 */
export function formatTimeLeft(days: number): string {
    if (days < 0) {
        // Overdue: use same thresholds but with "overdue" suffix
        const absDays = Math.abs(days);

        if (absDays < 14) {
            return `${absDays}d overdue`;
        }
        if (absDays < 60) {
            const weeks = Math.floor(absDays / 7);
            return `${weeks} week${weeks !== 1 ? 's' : ''} overdue`;
        }
        if (absDays < 365) {
            const months = Math.floor(absDays / 30);
            return `${months} month${months !== 1 ? 's' : ''} overdue`;
        }
        const years = Math.floor(absDays / 365);
        return `${years} year${years !== 1 ? 's' : ''} overdue`;
    }
    return formatTimeUnit(days, 'left');
}

/**
 * Formats the "ago" string based on days difference using friendly, approximate language.
 * Fits the "Ago" brand and reduces anxiety.
 * Now uses unified time formatting thresholds.
 */
export function getFriendlyRelativeTime(diffDays: number): string {
    return formatTimeAgo(diffDays);
}

/**
 * Formats a date for the secondary date display in Recent view.
 */
export function getExactDate(dateStr: string): string {
    const date = parseDateOnly(dateStr);
    const today = parseDateOnly(getTodayDateString());

    const options: Intl.DateTimeFormatOptions = {
        month: 'short',
        day: 'numeric',
    };

    if (date.getFullYear() !== today.getFullYear()) {
        options.year = 'numeric';
    }

    return date.toLocaleDateString('en-US', options);
}

/**
 * Formats the interval between two dates as a compact string.
 * Under 365 days: "Nd" (e.g., "3d", "25d", "364d")
 * 365 days or more: "Ny Nd" (e.g., "2y 3d")
 */
export function formatInterval(deltaDays: number): string {
    if (deltaDays < 365) {
        return `${deltaDays}d`;
    }
    const years = Math.floor(deltaDays / 365);
    const days = deltaDays % 365;
    if (days === 0) return `${years}y`;
    return `${years}y ${days}d`;
}

/**
 * Formats interval for Recent/Upcoming view (e.g., "Every 7 days")
 * NO tilde (~) character as per spec.
 */
export function formatIntervalLong(interval: number, unit: IntervalUnit): string {
    const unitStr = formatIntervalUnit(interval, unit);
    return `Every ${interval} ${unitStr}`;
}

/**
 * Formats interval for Recent view cards (e.g., "↻ 5d", "↻ 2w")
 * Abbreviates units: d, w, mo, y
 * Adds repeat icon ↻
 */
export function formatIntervalShort(interval: number, unit: IntervalUnit): string {
    const unitMap: Record<string, string> = {
        days: 'd',
        weeks: 'w',
        months: 'mo',
        years: 'y'
    };
    return `↻ ${interval}${unitMap[unit] || unit}`;
}

/**
 * Formats a date string for display (e.g., "Jan 2" or "Jan 2, 2024").
 * Adds the year if the date is more than thresholdDays ago.
 */
export function formatDisplayDate(dateStr: string, thresholdDays: number = 280): string {
    const date = parseDateOnly(dateStr);
    const today = parseDateOnly(getTodayDateString());

    // Need diffDaysDateOnly from calculations - will need to import
    // For now, calculate inline
    const utcFrom = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const utcTo = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    const diff = Math.floor((utcFrom - utcTo) / (1000 * 60 * 60 * 24));

    const options: Intl.DateTimeFormatOptions = {
        month: 'short',
        day: 'numeric',
    };

    // Add year if more than 280 days ago OR if from a different year
    if (diff > thresholdDays || date.getFullYear() !== today.getFullYear()) {
        options.year = 'numeric';
    }

    return date.toLocaleDateString('en-US', options);
}

/**
 * Formats a due date according to the specific Option E requirement:
 * If due date is in current year, omit year. e.g. "Due: Jan 29"
 * If due date is in different year, include year. e.g. "Due: Oct 16, 2027"
 */
export function formatDueDate(dueDate: string): string {
    const today = new Date();
    const due = parseDateOnly(dueDate);

    // If due date is in current year, omit year
    if (due.getFullYear() === today.getFullYear()) {
        return `Due: ${due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
    }

    // If due date is in different year, include year
    return `Due: ${due.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
}

/**
 * Formats an interval unit based on the count (singular/plural)
 */
export function formatIntervalUnit(interval: number, unit: IntervalUnit): string {
    if (interval === 1) {
        // Handle irregular pluralization if needed, but for our units, just stripping 's' works
        return unit === 'days' ? 'day' :
            unit === 'weeks' ? 'week' :
                unit === 'months' ? 'month' :
                    'year';
    }
    return unit;
}

/**
 * Format next due date for display with style indicator
 */
export function formatNextDue(nextDueStr: string): {
    text: string;
    style: 'normal' | 'soon' | 'urgent' | 'overdue';
    daysRemaining: number;
} {
    // Need daysUntilDue from calculations
    const today = getTodayDateString();
    const todayDate = parseDateOnly(today);
    const nextDue = parseDateOnly(nextDueStr);

    const utcToday = Date.UTC(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
    const utcNextDue = Date.UTC(nextDue.getFullYear(), nextDue.getMonth(), nextDue.getDate());
    const days = -Math.floor((utcToday - utcNextDue) / (1000 * 60 * 60 * 24));

    if (days < 0) {
        const overdueDays = Math.abs(days);
        return {
            text: `Overdue by ${overdueDays} day${overdueDays !== 1 ? 's' : ''}`,
            style: 'overdue',
            daysRemaining: days,
        };
    }

    if (days === 0) {
        return {
            text: 'Due today',
            style: 'urgent',
            daysRemaining: 0,
        };
    }

    if (days <= 7) {
        return {
            text: `in ${days} day${days !== 1 ? 's' : ''}`,
            style: days <= 3 ? 'urgent' : 'soon',
            daysRemaining: days,
        };
    }

    // Format as full date for dates more than 7 days out
    const dueDate = parseDateOnly(nextDueStr);
    return {
        text: dueDate.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        }),
        style: 'normal',
        daysRemaining: days,
    };
}

/**
 * Format month and year for display
 */
export function formatMonthYear(date: Date): string {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

import { IntervalUnit } from './types';

/**
 * Parses a YYYY-MM-DD string into a Date object treated as local midnight.
 * Crucially, prevents timezone shifts by handling the string manually.
 */
export function parseDateOnly(dateStr: string): Date {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        throw new Error(`Invalid date format: ${dateStr}`);
    }
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d);
}

/**
 * Returns the number of days between two YYYY-MM-DD strings.
 * fromDate - toDate. (e.g. today - yesterday = 1)
 */
export function diffDaysDateOnly(fromDateStr: string, toDateStr: string): number {
    const from = parseDateOnly(fromDateStr);
    const to = parseDateOnly(toDateStr);
    // Discard time portion safely by using MSTime / 86400000
    // Since we parsed as local midnight, diffing timestamps accounts for DST if local time crosses it? 
    // Actually, UTC approach is safer for "days between" to avoid DST glitches.

    const utcFrom = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
    const utcTo = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());

    const msPerDay = 1000 * 60 * 60 * 24;
    return Math.floor((utcFrom - utcTo) / msPerDay);
}

/**
 * Formats the "ago" string based on days difference.
 */
export function formatAgo(diffDays: number): string {
    if (diffDays < 0) return 'In the future'; // Should not happen often but handle safely
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 365) return `${diffDays} days ago`;

    const years = Math.floor(diffDays / 365);
    const days = diffDays % 365;
    return `${years} year${years === 1 ? '' : 's'} ${days} day${days === 1 ? '' : 's'} ago`;
}

/**
 * Formats the interval between two dates as a compact string.
 * Under 365 days: "Nd" (e.g., "3d", "25d", "364d")
 * 365 days or more: "Ny Nd" (e.g., "1y 0d", "1y 25d", "2y 3d")
 * Always shows days component, even if 0 (consistent format).
 */
export function formatInterval(deltaDays: number): string {
    if (deltaDays < 365) {
        return `${deltaDays}d`;
    }
    const years = Math.floor(deltaDays / 365);
    const days = deltaDays % 365;
    return `${years}y ${days}d`;
}

/**
 * Get today's date string YYYY-MM-DD
 */
export function getTodayDateString(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * Formats a date string for display (e.g., "Jan 2" or "Jan 2, 2024").
 * Adds the year if the date is more than thresholdDays ago.
 */
export function formatDisplayDate(dateStr: string, thresholdDays: number = 280): string {
    const date = parseDateOnly(dateStr);
    const today = parseDateOnly(getTodayDateString());
    const diff = diffDaysDateOnly(getTodayDateString(), dateStr);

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
 * Calculate next due date from last done date + interval
 */
export function calculateNextDue(
    lastDoneStr: string,
    interval: number,
    unit: 'days' | 'weeks' | 'months' | 'years'
): string {
    const lastDone = parseDateOnly(lastDoneStr);

    switch (unit) {
        case 'days':
            lastDone.setDate(lastDone.getDate() + interval);
            break;
        case 'weeks':
            lastDone.setDate(lastDone.getDate() + interval * 7);
            break;
        case 'months':
            lastDone.setMonth(lastDone.getMonth() + interval);
            break;
        case 'years':
            lastDone.setFullYear(lastDone.getFullYear() + interval);
            break;
    }

    const year = lastDone.getFullYear();
    const month = String(lastDone.getMonth() + 1).padStart(2, '0');
    const day = String(lastDone.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * Convert interval to days for progress calculation
 */
export function intervalToDays(interval: number, unit: 'days' | 'weeks' | 'months' | 'years'): number {
    switch (unit) {
        case 'days':
            return interval;
        case 'weeks':
            return interval * 7;
        case 'months':
            return interval * 30; // Approximate
        case 'years':
            return interval * 365;
    }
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
 * Calculate days until due (negative if overdue)
 */
export function daysUntilDue(nextDueStr: string): number {
    const today = getTodayDateString();
    return -diffDaysDateOnly(today, nextDueStr); // Negate because diffDays is from-to
}

/**
 * Format next due date for display with style indicator
 */
export function formatNextDue(nextDueStr: string): {
    text: string;
    style: 'normal' | 'soon' | 'urgent' | 'overdue';
    daysRemaining: number;
} {
    const days = daysUntilDue(nextDueStr);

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
 * Calculate progress percentage for interval circle (0-100, capped at 100)
 */
export function calculateIntervalProgress(
    lastDoneStr: string | null,
    intervalDays: number
): number {
    if (!lastDoneStr || intervalDays <= 0) return 0;

    const today = getTodayDateString();
    const daysSince = diffDaysDateOnly(today, lastDoneStr);

    if (daysSince < 0) return 0; // Last done is in the future (shouldn't happen)

    const progress = (daysSince / intervalDays) * 100;
    return Math.min(100, progress); // Cap at 100%
}

/**
 * Urgency level type for layered visual urgency system
 * Uses ratio-based thresholds for nuanced urgency display
 */
export type UrgencyLevel = 'urgent' | 'warning' | 'good-medium' | 'comfortable' | 'very-comfortable' | 'neutral';

/**
 * Legacy task status type for backward compatibility
 * @deprecated Use UrgencyLevel for new implementations
 */
export type TaskStatusType = 'overdue' | 'upcoming' | 'ok' | 'neutral';

/**
 * Calculate urgency level based on ratio of time remaining to total interval
 * - >80% remaining: very-comfortable
 * - 50-80% remaining: comfortable
 * - 20-50% remaining: good-medium
 * - <20% remaining: warning
 * - Overdue: urgent
 * - No interval: neutral
 */
export function getUrgencyLevel(
    daysRemaining: number,
    intervalDays: number,
    isOverdue: boolean
): UrgencyLevel {
    if (isOverdue) {
        return 'urgent';
    }

    if (!intervalDays || intervalDays <= 0) {
        return 'neutral';
    }

    const ratio = daysRemaining / intervalDays;

    if (ratio > 0.8) {
        return 'very-comfortable';
    } else if (ratio > 0.5) {
        return 'comfortable';
    } else if (ratio > 0.2) {
        return 'good-medium';
    } else {
        return 'warning';
    }
}

/**
 * Get card background CSS class based on urgency level
 */
export function getCardBgClass(urgencyLevel: UrgencyLevel): string {
    switch (urgencyLevel) {
        case 'very-comfortable':
            return 'card-bg-very-comfortable';
        case 'comfortable':
        case 'good-medium':
            return 'card-bg-comfortable';
        case 'warning':
            return 'card-bg-warning';
        case 'urgent':
            return 'card-bg-urgent';
        case 'neutral':
        default:
            return 'card-bg-neutral';
    }
}

/**
 * Get status pill CSS class based on urgency level
 */
export function getStatusPillClass(urgencyLevel: UrgencyLevel): string {
    switch (urgencyLevel) {
        case 'very-comfortable':
            return 'status-good-very-low';
        case 'comfortable':
            return 'status-good-low';
        case 'good-medium':
            return 'status-good-medium';
        case 'warning':
            return 'status-warning-high';
        case 'urgent':
            return 'status-urgent';
        case 'neutral':
        default:
            return 'status-neutral';
    }
}

/**
 * Calculate task status and display text for card views
 * Now includes urgency level for visual styling
 */
export function getTaskStatus(
    isRecurring: boolean,
    daysSince: number | null,
    nextDueStr: string | null,
    intervalDays: number = 0
): {
    status: TaskStatusType;
    statusText: string;
    daysValue: number;
    urgencyLevel: UrgencyLevel;
} {
    // Non-recurring tasks get neutral status
    if (!isRecurring) {
        if (daysSince === null) {
            return { status: 'neutral', statusText: 'Not yet done', daysValue: -1, urgencyLevel: 'neutral' };
        }
        if (daysSince === 0) {
            return { status: 'neutral', statusText: 'Today', daysValue: 0, urgencyLevel: 'neutral' };
        }
        if (daysSince === 1) {
            return { status: 'neutral', statusText: '1 day ago', daysValue: 1, urgencyLevel: 'neutral' };
        }
        // Format as "X days ago" or "X weeks ago" for better readability
        if (daysSince < 14) {
            return { status: 'neutral', statusText: `${daysSince} days ago`, daysValue: daysSince, urgencyLevel: 'neutral' };
        }
        if (daysSince >= 365) {
            const years = Math.floor(daysSince / 365);
            const days = daysSince % 365;
            return { status: 'neutral', statusText: `${years}y ${days}d ago`, daysValue: daysSince, urgencyLevel: 'neutral' };
        }
        const weeks = Math.floor(daysSince / 7);
        return { status: 'neutral', statusText: `${weeks} weeks ago`, daysValue: daysSince, urgencyLevel: 'neutral' };
    }

    // Recurring tasks
    if (!nextDueStr) {
        // No due date yet (never done)
        return { status: 'neutral', statusText: 'Not yet done', daysValue: -1, urgencyLevel: 'neutral' };
    }

    const today = getTodayDateString();
    const daysUntil = -diffDaysDateOnly(today, nextDueStr);
    const isOverdue = daysUntil < 0;

    // Calculate urgency level using new ratio-based system
    const urgencyLevel = getUrgencyLevel(daysUntil, intervalDays, isOverdue);

    // Format status text based on days value
    const formatStatusText = (days: number): string => {
        if (days < 0) {
            const overdueDays = Math.abs(days);
            return `${overdueDays}d overdue`;
        }
        if (days === 0) return 'Due today';
        if (days === 1) return '1 day left';
        if (days < 30) return `${days} days left`;
        if (days < 365) {
            const weeks = Math.floor(days / 7);
            return `${weeks} week${weeks === 1 ? '' : 's'} left`;
        }
        const years = Math.floor(days / 365);
        return `${years}y left`;
    };

    const statusText = formatStatusText(daysUntil);

    // Map urgency level to legacy status for backward compatibility
    let status: TaskStatusType;
    if (urgencyLevel === 'urgent') {
        status = 'overdue';
    } else if (urgencyLevel === 'warning') {
        status = 'upcoming';
    } else if (urgencyLevel === 'neutral') {
        status = 'neutral';
    } else {
        status = 'ok';
    }

    return { status, statusText, daysValue: isOverdue ? Math.abs(daysUntil) : daysUntil, urgencyLevel };
}

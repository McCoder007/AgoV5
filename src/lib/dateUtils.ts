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
 * Item color type for 3-color system
 * Red = overdue, Yellow = plan soon, Green = everything else
 */
export type ItemColor = 'red' | 'yellow' | 'green' | 'neutral';

/**
 * Urgency level type for layered visual urgency system
 * Uses ratio-based thresholds for nuanced urgency display
 * @deprecated Use ItemColor for new implementations
 */
export type UrgencyLevel = 'urgent' | 'warning' | 'good-medium' | 'comfortable' | 'very-comfortable' | 'neutral';

/**
 * Legacy task status type for backward compatibility
 * @deprecated Use ItemColor for new implementations
 */
export type TaskStatusType = 'overdue' | 'upcoming' | 'ok' | 'neutral';

/**
 * Get item color based on 3-color system with cadence-dependent yellow window
 * - Red: overdue (or due today, optionally)
 * - Yellow: within planning window based on recurrence interval P
 * - Green: everything else
 * - Neutral: non-recurring items
 * 
 * Yellow window thresholds:
 * - P ≤ 14 days: yellow when due in ≤ 2 days
 * - P = 15-60 days: yellow when due in ≤ 7 days
 * - P = 61-180 days: yellow when due in ≤ 14 days
 * - P = 181-540 days: yellow when due in ≤ 30 days
 * - P = 547-1825 days (1.5-5 years): yellow when due in ≤ 90 days
 * - P > 1825 days (>5 years): yellow when due in ≤ 180 days
 */
export function getItemColor(
    daysUntil: number,
    intervalDays: number
): ItemColor {
    // Red: overdue (or due today)
    if (daysUntil < 0) {
        return 'red';
    }
    
    // Optional: treat due today as red for stronger urgency
    if (daysUntil === 0) {
        return 'red';
    }

    // Neutral: no interval (non-recurring)
    if (!intervalDays || intervalDays <= 0) {
        return 'neutral';
    }

    // Determine yellow window based on interval P
    let yellowWindowDays: number;
    if (intervalDays <= 14) {
        yellowWindowDays = 2;
    } else if (intervalDays <= 60) {
        yellowWindowDays = 7;
    } else if (intervalDays <= 180) {
        yellowWindowDays = 14;
    } else if (intervalDays <= 540) {
        yellowWindowDays = 30;
    } else if (intervalDays <= 1825) { // 1.5-5 years
        yellowWindowDays = 90;
    } else { // >5 years
        yellowWindowDays = 180;
    }

    // Yellow: within planning window
    if (daysUntil <= yellowWindowDays) {
        return 'yellow';
    }

    // Green: everything else
    return 'green';
}

/**
 * Calculate urgency level based on ratio of time remaining to total interval
 * - >80% remaining: very-comfortable
 * - 50-80% remaining: comfortable
 * - 20-50% remaining: good-medium
 * - <20% remaining: warning
 * - Overdue: urgent
 * - No interval: neutral
 * @deprecated Use getItemColor() for new implementations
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
 * Get card background CSS class based on item color
 */
export function getCardBgClass(color: ItemColor): string {
    switch (color) {
        case 'red':
            return 'card-bg-red';
        case 'yellow':
            return 'card-bg-yellow';
        case 'green':
            return 'card-bg-green';
        case 'neutral':
        default:
            return 'card-bg-neutral';
    }
}

/**
 * Get card background CSS class based on urgency level
 * @deprecated Use getCardBgClass(ItemColor) for new implementations
 */
export function getCardBgClassLegacy(urgencyLevel: UrgencyLevel): string {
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
 * Get status pill CSS class based on item color
 */
export function getStatusPillClass(color: ItemColor): string {
    switch (color) {
        case 'red':
            return 'status-red';
        case 'yellow':
            return 'status-yellow';
        case 'green':
            return 'status-green';
        case 'neutral':
        default:
            return 'status-neutral';
    }
}

/**
 * Get status pill CSS class based on urgency level
 * @deprecated Use getStatusPillClass(ItemColor) for new implementations
 */
export function getStatusPillClassLegacy(urgencyLevel: UrgencyLevel): string {
    switch (urgencyLevel) {
        case 'very-comfortable':
            return 'hero-later';
        case 'comfortable':
            return 'hero-upcoming';
        case 'good-medium':
            return 'hero-upcoming';
        case 'warning':
            return 'hero-soon';
        case 'urgent':
            return 'hero-overdue';
        case 'neutral':
        default:
            return 'status-neutral';
    }
}

/**
 * Calculate task status and display text for card views
 * Now uses 3-color system (red/yellow/green)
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
    color: ItemColor;
} {
    // Non-recurring tasks get neutral status
    if (!isRecurring) {
        if (daysSince === null) {
            return { 
                status: 'neutral', 
                statusText: 'Not yet done', 
                daysValue: -1, 
                urgencyLevel: 'neutral',
                color: 'neutral'
            };
        }
        // Use unified time formatting for consistency
        return { 
            status: 'neutral', 
            statusText: formatTimeAgo(daysSince), 
            daysValue: daysSince, 
            urgencyLevel: 'neutral',
            color: 'neutral'
        };
    }

    // Recurring tasks
    if (!nextDueStr) {
        // No due date yet (never done)
        return { 
            status: 'neutral', 
            statusText: 'Not yet done', 
            daysValue: -1, 
            urgencyLevel: 'neutral',
            color: 'neutral'
        };
    }

    const today = getTodayDateString();
    const daysUntil = -diffDaysDateOnly(today, nextDueStr);
    const isOverdue = daysUntil < 0;

    // Calculate color using new 3-color system
    const color = getItemColor(daysUntil, intervalDays);

    // Calculate urgency level for backward compatibility
    const urgencyLevel = getUrgencyLevel(daysUntil, intervalDays, isOverdue);

    // Format status text using unified time formatting
    const statusText = formatTimeLeft(daysUntil);

    // Map color to legacy status for backward compatibility
    let status: TaskStatusType;
    if (color === 'red') {
        status = 'overdue';
    } else if (color === 'yellow') {
        status = 'upcoming';
    } else if (color === 'neutral') {
        status = 'neutral';
    } else {
        status = 'ok';
    }

    return { 
        status, 
        statusText, 
        daysValue: isOverdue ? Math.abs(daysUntil) : daysUntil, 
        urgencyLevel,
        color
    };
}

/**
 * Group tasks for Upcoming view based on urgency.
 */
export function groupTasksForUpcomingView(tasks: any[]): {
    overdue: any[];
    thisWeek: any[];
    nextMonth: any[];
    later: any[];
} {
    const today = getTodayDateString();

    const overdue: any[] = [];
    const thisWeek: any[] = [];
    const nextMonth: any[] = [];
    const later: any[] = [];

    for (const task of tasks) {
        if (!task.nextDue) continue;

        const daysDiff = -diffDaysDateOnly(today, task.nextDue);

        if (daysDiff < 0) {
            overdue.push(task);
        } else if (daysDiff <= 7) {
            thisWeek.push(task);
        } else if (daysDiff <= 30) {
            nextMonth.push(task);
        } else {
            later.push(task);
        }
    }

    // Sort logic within each group
    const sortByUrgency = (a: any, b: any) => {
        return a.nextDue.localeCompare(b.nextDue);
    };

    overdue.sort(sortByUrgency); // Most overdue first is actually a different sort if we compare dates
    // For overdue, earlier date means more overdue.
    overdue.sort((a, b) => a.nextDue.localeCompare(b.nextDue));

    thisWeek.sort(sortByUrgency);
    nextMonth.sort(sortByUrgency);
    later.sort(sortByUrgency);

    return { overdue, thisWeek, nextMonth, later };
}

// ========================================
// Calendar View Utilities
// ========================================

/**
 * Get the start of the week (Sunday) for a given date
 */
export function getWeekStart(date: Date): Date {
    const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const day = result.getDay();
    result.setDate(result.getDate() - day);
    return result;
}

/**
 * Get the end of the week (Saturday) for a given date
 */
export function getWeekEnd(date: Date): Date {
    const result = getWeekStart(date);
    result.setDate(result.getDate() + 6);
    return result;
}

/**
 * Get the first day of the month for a given date
 */
export function getMonthStart(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), 1);
}

/**
 * Get the last day of the month for a given date
 */
export function getMonthEnd(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

/**
 * Add days to a date
 */
export function addDays(date: Date, days: number): Date {
    const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    result.setDate(result.getDate() + days);
    return result;
}

/**
 * Add months to a date
 */
export function addMonths(date: Date, months: number): Date {
    const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    result.setMonth(result.getMonth() + months);
    return result;
}

/**
 * Convert a Date object to YYYY-MM-DD string
 */
export function dateToString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * Check if two dates are the same day
 */
export function isSameDay(date1: Date, date2: Date): boolean {
    return date1.getFullYear() === date2.getFullYear() &&
        date1.getMonth() === date2.getMonth() &&
        date1.getDate() === date2.getDate();
}

/**
 * Check if a date is within a range (inclusive)
 */
export function isDateInRange(date: Date, start: Date, end: Date): boolean {
    const dateStr = dateToString(date);
    const startStr = dateToString(start);
    const endStr = dateToString(end);
    return dateStr >= startStr && dateStr <= endStr;
}

/**
 * Get array of dates for calendar display (week view)
 */
export function getWeekDays(weekStart: Date): Date[] {
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
        days.push(addDays(weekStart, i));
    }
    return days;
}

/**
 * Get array of dates for calendar display (month view)
 * Returns 35-42 days to fill the grid including prev/next month days
 */
export function getCalendarDays(year: number, month: number): Date[] {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    // Start from the Sunday of the week containing the first day
    const calendarStart = getWeekStart(firstDay);

    // We need 6 rows (42 days) if the month spans 6 weeks, otherwise 5 rows (35 days)
    const lastDayWeekday = lastDay.getDay();
    const firstDayWeekday = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    // Calculate total days needed: we need complete weeks
    const daysBeforeFirst = firstDayWeekday;
    const daysAfterLast = 6 - lastDayWeekday;
    const totalDays = daysBeforeFirst + daysInMonth + daysAfterLast;

    // Ensure we have either 35 or 42 days for consistent grid
    const gridDays = totalDays <= 35 ? 35 : 42;

    const days: Date[] = [];
    for (let i = 0; i < gridDays; i++) {
        days.push(addDays(calendarStart, i));
    }
    return days;
}

/**
 * Format month and year for display
 */
export function formatMonthYear(date: Date): string {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

/**
 * Task with calculated due date for calendar grouping
 */
export interface TaskWithDue {
    id: string;
    title: string;
    categoryId: string;
    dueDate: Date;
    dueDateStr: string;
    lastDone: string | null;
    interval: number;
    intervalUnit: IntervalUnit;
}

/**
 * Group tasks by week periods (This Week, Next Week, Beyond)
 */
export function groupTasksForWeekView(
    tasks: TaskWithDue[],
    currentWeekStart: Date
): { thisWeek: TaskWithDue[]; nextWeek: TaskWithDue[]; beyond: TaskWithDue[] } {
    const thisWeekEnd = addDays(currentWeekStart, 6);
    const nextWeekStart = addDays(currentWeekStart, 7);
    const nextWeekEnd = addDays(currentWeekStart, 13);

    const thisWeek: TaskWithDue[] = [];
    const nextWeek: TaskWithDue[] = [];
    const beyond: TaskWithDue[] = [];

    for (const task of tasks) {
        if (isDateInRange(task.dueDate, currentWeekStart, thisWeekEnd)) {
            thisWeek.push(task);
        } else if (isDateInRange(task.dueDate, nextWeekStart, nextWeekEnd)) {
            nextWeek.push(task);
        } else if (task.dueDate > nextWeekEnd) {
            beyond.push(task);
        }
    }

    // Sort each group by due date
    const sortByDue = (a: TaskWithDue, b: TaskWithDue) => a.dueDateStr.localeCompare(b.dueDateStr);
    thisWeek.sort(sortByDue);
    nextWeek.sort(sortByDue);
    beyond.sort(sortByDue);

    return { thisWeek, nextWeek, beyond };
}

/**
 * Group tasks by month periods (This Month, Next Month, Beyond)
 */
export function groupTasksForMonthView(
    tasks: TaskWithDue[],
    currentMonth: number,
    currentYear: number
): { thisMonth: TaskWithDue[]; nextMonth: TaskWithDue[]; beyond: TaskWithDue[] } {
    const thisMonthStart = new Date(currentYear, currentMonth, 1);
    const thisMonthEnd = new Date(currentYear, currentMonth + 1, 0);
    const nextMonthStart = new Date(currentYear, currentMonth + 1, 1);
    const nextMonthEnd = new Date(currentYear, currentMonth + 2, 0);

    const thisMonth: TaskWithDue[] = [];
    const nextMonth: TaskWithDue[] = [];
    const beyond: TaskWithDue[] = [];

    for (const task of tasks) {
        if (isDateInRange(task.dueDate, thisMonthStart, thisMonthEnd)) {
            thisMonth.push(task);
        } else if (isDateInRange(task.dueDate, nextMonthStart, nextMonthEnd)) {
            nextMonth.push(task);
        } else if (task.dueDate > nextMonthEnd) {
            beyond.push(task);
        }
    }

    // Sort each group by due date
    const sortByDue = (a: TaskWithDue, b: TaskWithDue) => a.dueDateStr.localeCompare(b.dueDateStr);
    thisMonth.sort(sortByDue);
    nextMonth.sort(sortByDue);
    beyond.sort(sortByDue);

    return { thisMonth, nextMonth, beyond };
}

// ========================================
// Smart Time-Based Grouping
// ========================================

/**
 * Task group types for week view with smart grouping
 */
export type WeekTaskGroup =
    | 'overdue'
    | 'thisWeek'
    | 'nextWeek'
    | 'inACoupleWeeks'
    | 'nextMonth'
    | 'inAFewMonths'
    | 'laterThisYear'
    | 'nextYear'
    | 'wayOut';

/**
 * Task group types for month view with smart grouping
 */
export type MonthTaskGroup =
    | 'overdue'
    | 'thisMonth'
    | 'nextMonth'
    | 'inAFewMonths'
    | 'laterThisYear'
    | 'nextYear'
    | 'wayOut';

/**
 * Check if two dates are in the same month
 */
function isSameMonth(date1: Date, date2: Date): boolean {
    return date1.getFullYear() === date2.getFullYear()
        && date1.getMonth() === date2.getMonth();
}

/**
 * Check if two dates are in the same year
 */
function isSameYear(date1: Date, date2: Date): boolean {
    return date1.getFullYear() === date2.getFullYear();
}

/**
 * Get difference in months between two dates (approximate)
 */
function differenceInMonths(date1: Date, date2: Date): number {
    return (date1.getFullYear() - date2.getFullYear()) * 12
        + (date1.getMonth() - date2.getMonth());
}

/**
 * Group tasks with smart time-based grouping for week view
 * Groups: This Week, Next Week, In a Couple Weeks, Next Month, 
 *         In a Few Months, Later This Year, Next Year, Way Out
 */
export function groupTasksForWeekViewSmart(
    tasks: TaskWithDue[],
    currentWeekStart: Date,
    today: Date
): Record<WeekTaskGroup, TaskWithDue[]> {
    const result: Record<WeekTaskGroup, TaskWithDue[]> = {
        overdue: [],
        thisWeek: [],
        nextWeek: [],
        inACoupleWeeks: [],
        nextMonth: [],
        inAFewMonths: [],
        laterThisYear: [],
        nextYear: [],
        wayOut: [],
    };

    const todayStr = dateToString(today);
    const todayWeekStart = getWeekStart(today);
    const thisWeekEnd = addDays(todayWeekStart, 6);
    const nextWeekStart = addDays(todayWeekStart, 7);
    const nextWeekEnd = addDays(todayWeekStart, 13);
    const nextMonthDate = new Date(today.getFullYear(), today.getMonth() + 1, 1);

    for (const task of tasks) {
        // Check if overdue (due date is before today)
        if (task.dueDateStr < todayStr) {
            result.overdue.push(task);
        } else if (isDateInRange(task.dueDate, todayWeekStart, thisWeekEnd)) {
            result.thisWeek.push(task);
        } else if (isDateInRange(task.dueDate, nextWeekStart, nextWeekEnd)) {
            result.nextWeek.push(task);
        } else if (task.dueDate > nextWeekEnd) {
            // Calculate days from today for smart grouping
            const daysDiff = Math.floor((task.dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            const monthsDiff = differenceInMonths(task.dueDate, today);
            const yearsDiff = task.dueDate.getFullYear() - today.getFullYear();

            if (daysDiff <= 28) {
                result.inACoupleWeeks.push(task);
            } else if (isSameMonth(nextMonthDate, task.dueDate)) {
                result.nextMonth.push(task);
            } else if (monthsDiff <= 6) {
                result.inAFewMonths.push(task);
            } else if (isSameYear(today, task.dueDate)) {
                result.laterThisYear.push(task);
            } else if (yearsDiff === 1) {
                result.nextYear.push(task);
            } else {
                result.wayOut.push(task);
            }
        }
    }

    // Sort each group by due date
    const sortByDue = (a: TaskWithDue, b: TaskWithDue) => a.dueDateStr.localeCompare(b.dueDateStr);
    for (const key of Object.keys(result) as WeekTaskGroup[]) {
        result[key].sort(sortByDue);
    }

    return result;
}

/**
 * Group tasks with smart time-based grouping for month view
 * Groups: This Month, Next Month, In a Few Months, Later This Year, Next Year, Way Out
 */
export function groupTasksForMonthViewSmart(
    tasks: TaskWithDue[],
    currentMonth: number,
    currentYear: number,
    today: Date
): Record<MonthTaskGroup, TaskWithDue[]> {
    const result: Record<MonthTaskGroup, TaskWithDue[]> = {
        overdue: [],
        thisMonth: [],
        nextMonth: [],
        inAFewMonths: [],
        laterThisYear: [],
        nextYear: [],
        wayOut: [],
    };

    const todayStr = dateToString(today);
    const thisMonthDate = new Date(today.getFullYear(), today.getMonth(), 1);
    const nextMonthDate = new Date(today.getFullYear(), today.getMonth() + 1, 1);

    for (const task of tasks) {
        // Check if overdue (due date is before today)
        if (task.dueDateStr < todayStr) {
            result.overdue.push(task);
            continue;
        }

        const monthsDiff = differenceInMonths(task.dueDate, today);
        const yearsDiff = task.dueDate.getFullYear() - today.getFullYear();

        if (isSameMonth(thisMonthDate, task.dueDate)) {
            result.thisMonth.push(task);
        } else if (isSameMonth(nextMonthDate, task.dueDate)) {
            result.nextMonth.push(task);
        } else if (monthsDiff <= 6) {
            result.inAFewMonths.push(task);
        } else if (isSameYear(today, task.dueDate)) {
            result.laterThisYear.push(task);
        } else if (yearsDiff === 1) {
            result.nextYear.push(task);
        } else {
            result.wayOut.push(task);
        }
    }

    // Sort each group by due date
    const sortByDue = (a: TaskWithDue, b: TaskWithDue) => a.dueDateStr.localeCompare(b.dueDateStr);
    for (const key of Object.keys(result) as MonthTaskGroup[]) {
        result[key].sort(sortByDue);
    }

    return result;
}

/**
 * Get tasks with due dates for a specific day
 */
export function getTasksForDay(tasks: TaskWithDue[], day: Date): TaskWithDue[] {
    const dayStr = dateToString(day);
    return tasks.filter(task => task.dueDateStr === dayStr);
}

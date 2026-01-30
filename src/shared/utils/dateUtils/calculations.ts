/**
 * Date calculation utilities
 * Handles mathematical operations on dates
 */

import { parseDateOnly, getTodayDateString } from './parsing';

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
 * Calculate days until due (negative if overdue)
 */
export function daysUntilDue(nextDueStr: string): number {
    const today = getTodayDateString();
    return -diffDaysDateOnly(today, nextDueStr); // Negate because diffDays is from-to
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

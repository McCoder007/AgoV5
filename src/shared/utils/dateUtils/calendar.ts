/**
 * Calendar-specific utilities
 * Handles calendar grid generation and date range operations
 */

import { dateToString } from './parsing';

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

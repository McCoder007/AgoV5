/**
 * Task grouping utilities
 * Handles grouping tasks by time periods for different views
 */

import { getTodayDateString, dateToString } from './parsing';
import { diffDaysDateOnly } from './calculations';
import { getWeekStart, addDays, isDateInRange } from './calendar';
import type { TaskWithDue, TaskWithNextDue, WeekTaskGroup, MonthTaskGroup } from './types';

/**
 * Group tasks for Upcoming view based on urgency.
 */
export function groupTasksForUpcomingView<T extends { nextDue?: string | null }>(tasks: T[]): {
    overdue: T[];
    thisWeek: T[];
    nextMonth: T[];
    later: T[];
} {
    const today = getTodayDateString();

    const overdue: T[] = [];
    const thisWeek: T[] = [];
    const nextMonth: T[] = [];
    const later: T[] = [];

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
    const sortByUrgency = (a: T, b: T) => {
        return (a.nextDue || '').localeCompare(b.nextDue || '');
    };

    overdue.sort(sortByUrgency); // Most overdue first is actually a different sort if we compare dates
    // For overdue, earlier date means more overdue.
    overdue.sort((a, b) => (a.nextDue || '').localeCompare(b.nextDue || ''));

    thisWeek.sort(sortByUrgency);
    nextMonth.sort(sortByUrgency);
    later.sort(sortByUrgency);

    return { overdue, thisWeek, nextMonth, later };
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

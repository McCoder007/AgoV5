/**
 * Type definitions for date utilities
 */

import { IntervalUnit } from '@/lib/types';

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
 * Task with next due date for grouping in Upcoming view
 */
export interface TaskWithNextDue {
    nextDue?: string | null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [key: string]: any;
}

/**
 * Grouped tasks for Upcoming view
 */
export interface GroupedTasks<T = any> {
  overdue: T[];
  thisWeek: T[];
  nextMonth: T[];
  later: T[];
}

// Re-export IntervalUnit for convenience
export type { IntervalUnit };

/**
 * Date utilities barrel export
 * Re-exports all date utility functions and types
 */

// Parsing
export {
    parseDateOnly,
    getTodayDateString,
    dateToString
} from './parsing';

// Formatting
export {
    formatAgo,
    formatTimeAgo,
    formatTimeLeft,
    getFriendlyRelativeTime,
    getExactDate,
    formatInterval,
    formatIntervalLong,
    formatIntervalShort,
    formatDisplayDate,
    formatDueDate,
    formatIntervalUnit,
    formatNextDue,
    formatMonthYear
} from './formatting';

// Calculations
export {
    diffDaysDateOnly,
    calculateNextDue,
    intervalToDays,
    daysUntilDue,
    calculateIntervalProgress
} from './calculations';

// Calendar
export {
    getWeekStart,
    getWeekEnd,
    getMonthStart,
    getMonthEnd,
    addDays,
    addMonths,
    isSameDay,
    isDateInRange,
    getWeekDays,
    getCalendarDays
} from './calendar';

// Task Status
export {
    getItemColor,
    getUrgencyLevel,
    getCardBgClass,
    getCardBgClassLegacy,
    getStatusPillClass,
    getStatusPillClassLegacy,
    getTaskStatus
} from './taskStatus';

// Grouping
export {
    groupTasksForUpcomingView,
    groupTasksForWeekView,
    groupTasksForMonthView,
    groupTasksForWeekViewSmart,
    groupTasksForMonthViewSmart,
    getTasksForDay
} from './grouping';

// Types
export type {
    ItemColor,
    UrgencyLevel,
    TaskStatusType,
    TaskWithDue,
    TaskWithNextDue,
    WeekTaskGroup,
    MonthTaskGroup,
    GroupedTasks,
    IntervalUnit
} from './types';

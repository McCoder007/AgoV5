import { WeekTaskGroup, MonthTaskGroup } from '@/shared/utils/dateUtils';

// Day labels for week view
export const WEEKDAY_LABELS_SHORT = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
export const WEEKDAY_LABELS_MINI = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

// Smart grouping section titles
export const WEEK_GROUP_TITLES: Record<WeekTaskGroup, string> = {
    overdue: 'Overdue',
    thisWeek: 'This Week',
    nextWeek: 'Next Week',
    inACoupleWeeks: 'In a Couple Weeks',
    nextMonth: 'Next Month',
    inAFewMonths: 'In a Few Months',
    laterThisYear: 'Later This Year',
    nextYear: 'Next Year',
    wayOut: 'Way Out',
};

export const MONTH_GROUP_TITLES: Record<MonthTaskGroup, string> = {
    overdue: 'Overdue',
    thisMonth: 'This Month',
    nextMonth: 'Next Month',
    inAFewMonths: 'In a Few Months',
    laterThisYear: 'Later This Year',
    nextYear: 'Next Year',
    wayOut: 'Way Out',
};

// Order for rendering groups
export const WEEK_GROUP_ORDER: WeekTaskGroup[] = [
    'overdue', 'thisWeek', 'nextWeek', 'inACoupleWeeks', 'nextMonth',
    'inAFewMonths', 'laterThisYear', 'nextYear', 'wayOut'
];

export const MONTH_GROUP_ORDER: MonthTaskGroup[] = [
    'overdue', 'thisMonth', 'nextMonth', 'inAFewMonths',
    'laterThisYear', 'nextYear', 'wayOut'
];

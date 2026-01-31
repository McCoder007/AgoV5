import { useMemo } from 'react';
import { Item, Category, LogEntry } from '@/lib/types';
import {
  getTodayDateString,
  diffDaysDateOnly,
  parseDateOnly,
  intervalToDays,
  calculateIntervalProgress,
  formatNextDue,
  formatIntervalUnit,
  formatTimeAgo,
  daysUntilDue,
  getItemColor,
  getTaskStatus
} from '@/shared/utils/dateUtils';
import { CATEGORY_DEFAULT_ICONS } from '@/lib/categoryConstants';

interface UseItemDataParams {
  item: Item | undefined;
  category: Category | undefined;
  logs: LogEntry[];
}

/**
 * Custom hook for computing all display values for an item detail page
 * Handles reminder calculations, status, colors, and formatting
 */
export function useItemData({ item, category, logs }: UseItemDataParams) {
  const lastLog = logs[0]; // logs are sorted desc by date
  const today = getTodayDateString();

  // Get default category icon
  const getDefaultCategoryIcon = (cat: typeof category): string => {
    if (!cat) return 'ph:list-bullets-fill';
    return CATEGORY_DEFAULT_ICONS[cat.id.toLowerCase()] || CATEGORY_DEFAULT_ICONS[cat.name.toLowerCase()] || 'ph:list-bullets-fill';
  };

  // Get display icon: item.icon > category.icon > default
  const displayIcon = item?.icon || category?.icon || getDefaultCategoryIcon(category);

  const daysAgo = lastLog ? diffDaysDateOnly(today, lastLog.date) : 0;

  // Circle progress calculations for items with reminders
  const hasReminder = item?.reminder?.enabled && item.reminder.interval > 0;
  const intervalDays = hasReminder
    ? intervalToDays(item!.reminder!.interval, item!.reminder!.intervalUnit)
    : 0;
  const progress = hasReminder && lastLog
    ? calculateIntervalProgress(lastLog.date, intervalDays)
    : 0;

  // Determine if overdue
  const isOverdue = hasReminder && item!.reminder!.nextDue && progress >= 100;

  // Get due status info for reminder card
  const dueStatus = useMemo(() => {
    if (!hasReminder || !item?.reminder?.nextDue) return null;
    return formatNextDue(item.reminder.nextDue);
  }, [hasReminder, item?.reminder?.nextDue]);

  // Get item color using new 3-color system
  const itemColor = useMemo(() => {
    if (!hasReminder || !item?.reminder?.nextDue) return 'neutral';
    const daysUntil = daysUntilDue(item.reminder.nextDue);
    return getItemColor(daysUntil, intervalDays);
  }, [hasReminder, item?.reminder?.nextDue, intervalDays]);

  // Get task status for status pill
  const taskStatus = useMemo(() => {
    if (!hasReminder) return null;
    const nextDueStr = item?.reminder?.nextDue || null;
    const daysSince = lastLog ? diffDaysDateOnly(today, lastLog.date) : null;
    return getTaskStatus(!!hasReminder, daysSince, nextDueStr, intervalDays);
  }, [hasReminder, lastLog, today, item?.reminder?.nextDue, intervalDays]);

  // Format interval for display (e.g., "Every 30 days")
  const formatIntervalDisplay = () => {
    if (!hasReminder || !item?.reminder) return '';
    const { interval, intervalUnit } = item.reminder;
    return `Every ${interval} ${formatIntervalUnit(interval, intervalUnit)}`;
  };

  // Format date for footer display (e.g., "Oct 16, 2024")
  const formatFooterDate = (dateStr: string | null | undefined): string => {
    if (!dateStr) return '';
    const date = parseDateOnly(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Format days ago display using unified time formatting
  const formatDaysAgo = (days: number): string => {
    return formatTimeAgo(days);
  };

  // Format creation date
  const formatCreatedDate = (dateStr: string) => {
    try {
      const d = parseDateOnly(dateStr);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return {
    lastLog,
    displayIcon,
    daysAgo,
    hasReminder,
    intervalDays,
    progress,
    isOverdue,
    dueStatus,
    itemColor,
    taskStatus,
    formatIntervalDisplay,
    formatFooterDate,
    formatDaysAgo,
    formatCreatedDate
  };
}

/**
 * Task status and color utilities
 * Handles urgency levels, colors, and status calculations
 */

import { getTodayDateString } from './parsing';
import { diffDaysDateOnly } from './calculations';
import { formatTimeAgo, formatTimeLeft } from './formatting';
import type { ItemColor, UrgencyLevel, TaskStatusType } from './types';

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

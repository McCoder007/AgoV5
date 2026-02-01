'use client';

import React from 'react';
import { CategorySquircle } from '@/shared/components/ui';
import { getExactDate, formatIntervalShort } from '@/shared/utils/dateUtils';
import { getCategoryColors } from '@/shared/utils/colorUtils';
import { ViewProps } from '../types';

/**
 * Get text-only status CSS class based on item color
 * Uses the same color system as status pills but without backgrounds
 */
function getStatusTextClass(color: string): string {
    switch (color) {
        case 'red':
            return 'status-text-red';
        case 'yellow':
            return 'status-text-yellow';
        case 'green':
            return 'status-text-green';
        case 'neutral':
        default:
            return 'status-text-neutral';
    }
}

/**
 * Upcoming view for ItemCard (shows tasks sorted by due date)
 * Emphasizes status and due date
 */
export function UpcomingView({
    item,
    category,
    displayIcon,
    categoryName,
    isDarkMode,
    hasReminder,
    nextDueStr,
    statusText,
    color,
}: ViewProps) {
    const getCategoryTextColorStyle = (isDarkMode: boolean): { color: string } => {
        if (!category) {
            return { color: isDarkMode ? '#9CA3AF' : '#374151' };
        }
        const colors = getCategoryColors(category.name, category.color, isDarkMode);
        return { color: colors.color };
    };

    return (
        <div className="flex items-center gap-2">
            {/* Icon Container */}
            <div className="flex-shrink-0">
                <CategorySquircle
                    icon={displayIcon}
                    category={category}
                    size="list"
                    isDarkMode={isDarkMode}
                    ariaLabel={category ? `${category.name} category` : 'Uncategorized'}
                />
            </div>

            {/* Content Area - two rows, aligned to top */}
            <div className="flex flex-col flex-1 min-w-0 py-0.5 pl-0.5">
                {/* Row 1: Title (left) + Status Text (right) */}
                <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white leading-tight truncate">{item.title}</h3>
                    <span className={`text-sm font-medium whitespace-nowrap flex-shrink-0 ${getStatusTextClass(color)}`}>
                        {statusText}
                    </span>
                </div>

                {/* Row 2: Category+Recurrence (left) + Due Date (right) - fixed height for consistency */}
                <div className="flex items-center justify-between gap-2 mt-1 h-4">
                    <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-xs font-medium tracking-wide uppercase leading-4" style={getCategoryTextColorStyle(isDarkMode)}>
                            {categoryName}
                        </span>
                        {hasReminder && (
                            <>
                                <span className="text-gray-300 dark:text-gray-600 leading-4">•</span>
                                <span className="text-xs text-gray-500 dark:text-gray-400 leading-4">
                                    {formatIntervalShort(item.reminder!.interval, item.reminder!.intervalUnit)}
                                </span>
                            </>
                        )}
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap flex-shrink-0 leading-4">
                        {nextDueStr ? getExactDate(nextDueStr) : ''}
                    </span>
                </div>
            </div>
        </div>
    );
}

'use client';

import React from 'react';
import { CategorySquircle } from '@/shared/components/ui';
import { getFriendlyRelativeTime, getExactDate, formatIntervalShort } from '@/shared/utils/dateUtils';
import { getCategoryColors } from '@/shared/utils/colorUtils';
import { ViewProps } from '../types';

/**
 * Recent view for ItemCard (shows tasks sorted by last completion)
 * Emphasizes relative time and exact date
 */
export function RecentView({
    item,
    category,
    displayIcon,
    categoryName,
    isDarkMode,
    daysSince,
    lastLogDate,
    hasReminder,
    color,
}: ViewProps) {
    const getCategoryTextColorStyle = (isDarkMode: boolean): { color: string } => {
        if (!category) {
            return { color: isDarkMode ? '#9CA3AF' : '#374151' };
        }
        const colors = getCategoryColors(category.name, category.color, isDarkMode);
        return { color: colors.color };
    };

    // Determine status dot color if applicable
    let statusDot = null;
    if (hasReminder) {
        if (color === 'red') {
            statusDot = (
                <span className="w-2 h-2 rounded-full bg-red-500 inline-block" style={{ boxShadow: '0 0 6px rgba(239, 68, 68, 0.6)' }} />
            );
        } else if (color === 'yellow') {
            statusDot = (
                <span
                    className="w-2 h-2 rounded-full bg-amber-500 inline-block"
                    style={{ boxShadow: '0 0 6px rgba(245, 158, 11, 0.6)' }}
                />
            );
        }
    }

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
                {/* Row 1: Title (left) + Relative Time (right) */}
                <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white leading-tight truncate">{item.title}</h3>
                    <span className="text-sm font-medium text-gray-900 dark:text-white whitespace-nowrap flex-shrink-0">
                        {daysSince !== null ? getFriendlyRelativeTime(daysSince) : 'Never'}
                    </span>
                </div>

                {/* Row 2: Category+Recurrence (left) + Date+Dot (right) - fixed height for consistency */}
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
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                        <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap leading-4">
                            {daysSince !== null && lastLogDate ? getExactDate(lastLogDate) : ''}
                        </span>
                        {statusDot}
                    </div>
                </div>
            </div>
        </div>
    );
}

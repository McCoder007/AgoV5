'use client';

import React from 'react';
import { CategorySquircle, StatusBadge } from '@/shared/components/ui';
import { formatDisplayDate, formatIntervalUnit } from '@/shared/utils/dateUtils';
import { getCategoryColors } from '@/shared/utils/colorUtils';
import { ViewProps } from '../types';

/**
 * Standard view for ItemCard (used in regular density, upcoming/standard mode)
 * Shows full item details with status badge
 */
export function StandardView({
    item,
    category,
    displayIcon,
    categoryName,
    isDarkMode,
    daysSince,
    lastLogDate,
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
            {/* Squircle Icon Container */}
            <div className="flex-shrink-0">
                <CategorySquircle
                    icon={displayIcon}
                    category={category}
                    size="list"
                    isDarkMode={isDarkMode}
                    ariaLabel={category ? `${category.name} category` : 'Uncategorized'}
                />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0 pl-0.5">
                <div className="flex flex-col gap-1">
                    {/* Header Row: Title + Status Badge */}
                    <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white leading-tight line-clamp-2 flex-1">
                            {item.title}
                        </h3>

                        {/* Status Badge - refined styling */}
                        <StatusBadge text={statusText} color={color} size="md" />
                    </div>

                    {/* Category Tag - colored text only, like compact */}
                    <span
                        className="inline-block text-[11px] font-bold uppercase tracking-[0.6px]"
                        style={getCategoryTextColorStyle(isDarkMode)}
                    >
                        {categoryName}
                    </span>

                    {/* Task Details Row (interval + due date side-by-side) */}
                    <div className="task-details mt-0.5">
                        <span className="task-interval">
                            {hasReminder
                                ? `Every ${item.reminder!.interval} ${formatIntervalUnit(
                                      item.reminder!.interval,
                                      item.reminder!.intervalUnit
                                  )}`
                                : daysSince !== null
                                  ? `Last: ${formatDisplayDate(lastLogDate || '')}`
                                  : 'No schedule'}
                        </span>
                        {hasReminder && nextDueStr && <span className="task-due">Due: {formatDisplayDate(nextDueStr)}</span>}
                    </div>
                </div>
            </div>
        </div>
    );
}

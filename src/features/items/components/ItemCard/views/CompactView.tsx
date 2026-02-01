'use client';

import React from 'react';
import { CategorySquircle } from '@/shared/components/ui';
import { formatDisplayDate, getStatusPillClass } from '@/shared/utils/dateUtils';
import { getCategoryColors } from '@/shared/utils/colorUtils';
import { ViewProps } from '../types';

/**
 * Compact view for ItemCard (used in compact density mode)
 * Shows condensed item details with minimal spacing
 */
export function CompactView({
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

    const statusPillClass = getStatusPillClass(color);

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
                    {/* Header Row: Task Title + Status Badge */}
                    <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[16px] font-medium text-gray-900 dark:text-white leading-tight flex-1 truncate">
                            {item.title}
                        </h3>
                        {/* Upper Right: Status Badge */}
                        <span
                            className={`text-[11px] font-medium whitespace-nowrap px-2 py-0.5 rounded-md flex-shrink-0 ${statusPillClass}`}
                        >
                            {statusText}
                        </span>
                    </div>

                    {/* Metadata Row: Category + Due Date */}
                    <div className="flex items-center gap-1.5 min-w-0 pr-1">
                        {/* Category Label */}
                        <span
                            className="inline-block text-[10px] font-bold uppercase tracking-[0.6px] flex-shrink-0"
                            style={getCategoryTextColorStyle(isDarkMode)}
                        >
                            {categoryName}
                        </span>

                        {/* Separator + Due Date (only if has reminder) */}
                        {hasReminder && nextDueStr && (
                            <>
                                <span className="text-gray-500 dark:text-gray-600 flex-shrink-0">•</span>
                                <span className="text-[12px] text-gray-600 dark:text-gray-400 truncate">
                                    Due: {formatDisplayDate(nextDueStr)}
                                </span>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

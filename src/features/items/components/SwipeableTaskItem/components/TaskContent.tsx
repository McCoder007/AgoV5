import { Item, Category, LogEntry } from '@/lib/types';
import { CategorySquircle } from '@/shared/components/ui';
import { getCategoryColors } from '@/shared/utils/colorUtils';
import {
    formatIntervalShort,
    getFriendlyRelativeTime,
    getExactDate,
    formatDisplayDate,
    getStatusPillClass,
    ItemColor,
} from '@/shared/utils/dateUtils';
import { ListViewType } from '@/shared/components/forms/SegmentedControl';
import { CATEGORY_DEFAULT_ICONS } from '@/lib/categoryConstants';

interface TaskContentProps {
    item: Item;
    category: Category | undefined;
    lastLog: LogEntry | undefined;
    daysSince: number | null;
    hasReminder: boolean;
    nextDueStr: string | null;
    color: ItemColor;
    statusText: string;
    statusPillClass: string;
    isDarkMode: boolean;
    isCompact: boolean;
    listViewType?: ListViewType;
}

function getCategoryTextColorStyle(category: Category | undefined, isDarkMode: boolean): { color: string } {
    if (!category) {
        return { color: isDarkMode ? '#9CA3AF' : '#374151' };
    }

    const colors = getCategoryColors(category.name, category.color, isDarkMode);
    return { color: colors.color };
}

function getDefaultCategoryIcon(category: Category | undefined): string {
    if (!category) return 'ph:list-bullets-fill';

    const categoryId = category.id.toLowerCase();
    const categoryName = category.name.toLowerCase();

    return CATEGORY_DEFAULT_ICONS[categoryId] || CATEGORY_DEFAULT_ICONS[categoryName] || 'ph:list-bullets-fill';
}

function getStatusTextClass(color: ItemColor): string {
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

export function TaskContent({
    item,
    category,
    lastLog,
    daysSince,
    hasReminder,
    nextDueStr,
    color,
    statusText,
    statusPillClass,
    isDarkMode,
    isCompact,
    listViewType,
}: TaskContentProps) {
    const categoryName = category?.name || 'Uncategorized';
    const displayIcon = item.icon || category?.icon || getDefaultCategoryIcon(category);

    const renderStatusDot = () => {
        if (!hasReminder) return null;

        if (color === 'red') {
            return (
                <span
                    className="w-2 h-2 rounded-full bg-red-500 inline-block"
                    style={{ boxShadow: '0 0 6px rgba(239, 68, 68, 0.6)' }}
                />
            );
        } else if (color === 'yellow') {
            return (
                <span
                    className="w-2 h-2 rounded-full bg-amber-500 inline-block"
                    style={{ boxShadow: '0 0 6px rgba(245, 158, 11, 0.6)' }}
                />
            );
        }

        return null;
    };

    const renderRecentView = () => {
        const statusDot = renderStatusDot();

        return (
            <div className="flex items-center gap-2">
                <div className="flex-shrink-0">
                    <CategorySquircle
                        icon={displayIcon}
                        category={category}
                        size="list"
                        isDarkMode={isDarkMode}
                        ariaLabel={category ? `${category.name} category` : 'Uncategorized'}
                    />
                </div>

                <div className="flex flex-col flex-1 min-w-0 py-0.5 pl-0.5">
                    <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white leading-tight truncate">
                            {item.title}
                        </h3>
                        <span className="text-sm font-medium text-gray-900 dark:text-white whitespace-nowrap flex-shrink-0">
                            {daysSince !== null ? getFriendlyRelativeTime(daysSince) : 'Never'}
                        </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-1 h-4">
                        <div className="flex items-center gap-1.5 min-w-0">
                            <span
                                className="text-xs font-medium tracking-wide uppercase leading-4"
                                style={getCategoryTextColorStyle(category, isDarkMode)}
                            >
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
                                {daysSince !== null && lastLog ? getExactDate(lastLog.date) : ''}
                            </span>
                            {statusDot}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const renderUpcomingView = () => (
        <div className="flex items-center gap-2">
            <div className="flex-shrink-0">
                <CategorySquircle
                    icon={displayIcon}
                    category={category}
                    size="list"
                    isDarkMode={isDarkMode}
                    ariaLabel={category ? `${category.name} category` : 'Uncategorized'}
                />
            </div>

            <div className="flex flex-col flex-1 min-w-0 py-0.5 pl-0.5">
                <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white leading-tight truncate">
                        {item.title}
                    </h3>
                    <span className={`text-sm font-medium whitespace-nowrap flex-shrink-0 ${getStatusTextClass(color)}`}>
                        {statusText}
                    </span>
                </div>

                <div className="flex items-center justify-between gap-2 mt-1 h-4">
                    <div className="flex items-center gap-1.5 min-w-0">
                        <span
                            className="text-xs font-medium tracking-wide uppercase leading-4"
                            style={getCategoryTextColorStyle(category, isDarkMode)}
                        >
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

    const renderCompactView = () => (
        <div className="flex items-center gap-2">
            <div className="flex-shrink-0">
                <CategorySquircle
                    icon={displayIcon}
                    category={category}
                    size="list"
                    isDarkMode={isDarkMode}
                    ariaLabel={category ? `${category.name} category` : 'Uncategorized'}
                />
            </div>

            <div className="flex-1 min-w-0 pl-0.5">
                <div className="flex flex-col gap-1">
                    <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[16px] font-medium text-gray-900 dark:text-white leading-tight flex-1 truncate">
                            {item.title}
                        </h3>
                        <span
                            className={`text-[11px] font-medium whitespace-nowrap px-2 py-0.5 rounded-md flex-shrink-0 ${statusPillClass}`}
                        >
                            {statusText}
                        </span>
                    </div>

                    <div className="flex items-center gap-1.5 min-w-0 pr-1">
                        <span
                            className="inline-block text-[10px] font-bold uppercase tracking-[0.6px] flex-shrink-0"
                            style={getCategoryTextColorStyle(category, isDarkMode)}
                        >
                            {categoryName}
                        </span>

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

    if (isCompact) {
        return renderCompactView();
    }

    return listViewType === 'recent' ? renderRecentView() : renderUpcomingView();
}

'use client';

import { Item, Category, LogEntry } from '@/lib/types';
import {
    formatMonthYear,
    parseDateOnly,
    TaskWithDue,
} from '@/shared/utils/dateUtils';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { ItemCard } from '@/features/items/components/ItemCard';
import { useCalendarData } from './useCalendarData';
import { WeekView } from './components/WeekView';
import { MonthView } from './components/MonthView';
import { WEEK_GROUP_TITLES, MONTH_GROUP_TITLES, WEEK_GROUP_ORDER, MONTH_GROUP_ORDER } from './utils/constants';

export type { CalendarViewMode } from './useCalendarData';

interface CalendarViewProps {
    items: Item[];
    categories: Category[];
    allLogs: Record<string, LogEntry[]>;
    selectedCategory: string | null;
    searchQuery: string;
    density?: 'regular' | 'compact';
}

export function CalendarView({
    items,
    categories,
    allLogs,
    selectedCategory,
    searchQuery,
    density = 'regular',
}: CalendarViewProps) {
    const {
        viewMode,
        setViewMode,
        currentDate,
        selectedDate,
        isDarkMode,
        slideDirection,
        tasksWithDue,
        today,
        weekDays,
        calendarDays,
        weekGroups,
        monthGroups,
        itemsMap,
        navigatePrev,
        navigateNext,
        handleDateClick,
        handleKeyDown,
        handleTouchStart,
        handleTouchMove,
        handleTouchEnd,
    } = useCalendarData({
        items,
        categories,
        allLogs,
        selectedCategory,
        searchQuery,
    });

    // Render task section using ItemCard for swipe-to-complete support
    const renderTaskSection = (title: string, tasks: TaskWithDue[]) => {
        // If a date is selected, only show tasks for that date
        const filteredTasks = selectedDate
            ? tasks.filter(t => t.dueDateStr === selectedDate)
            : tasks;

        if (filteredTasks.length === 0) return null;

        // Format title for selected date
        let displayTitle = title;
        if (selectedDate) {
            const date = parseDateOnly(selectedDate);
            displayTitle = date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }

        return (
            <div className="task-section">
                {/* Section header */}
                <div className="section-header">
                    <h3 className="section-title">
                        {displayTitle}
                    </h3>
                </div>

                {/* Task cards using ItemCard for swipe support */}
                {filteredTasks.map(task => {
                    const item = itemsMap.get(task.id);
                    if (!item) return null;

                    return (
                        <ItemCard
                            key={task.id}
                            item={item}
                            density={density}
                        />
                    );
                })}
            </div>
        );
    };

    // Render empty state
    const renderEmptyState = () => {
        const periodName = viewMode === 'week' ? 'week' : 'month';

        return (
            <div className="text-center py-12 px-6">
                <div
                    className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                    style={{
                        background: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'
                    }}
                >
                    <Calendar size={32} style={{ color: isDarkMode ? '#666' : '#999' }} />
                </div>
                <h3
                    className="text-[16px] font-semibold mb-1"
                    style={{ color: isDarkMode ? '#fff' : '#1a1a1a' }}
                >
                    No tasks this {periodName}
                </h3>
                <p
                    className="text-[14px]"
                    style={{ color: isDarkMode ? '#666' : '#888' }}
                >
                    Tasks with reminders will appear here
                </p>
            </div>
        );
    };

    // Check if any groups have tasks
    const hasAnyTasks = viewMode === 'week'
        ? Object.values(weekGroups).some(group => group.length > 0)
        : Object.values(monthGroups).some(group => group.length > 0);

    return (
        <div className="pb-4">
            {/* Calendar Header */}
            <div className="mb-4">
                {/* Title row with view toggle */}
                <div className="flex items-center justify-between mb-3">
                    {/* Month/Year Title */}
                    <h2
                        className="text-[20px] font-semibold"
                        style={{ color: isDarkMode ? '#fff' : '#1a1a1a' }}
                    >
                        {formatMonthYear(currentDate)}
                    </h2>

                    {/* Compact segment control */}
                    <div
                        className="flex rounded-lg p-0.5 gap-0.5"
                        style={{
                            background: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)'
                        }}
                    >
                        <button
                            onClick={() => setViewMode('week')}
                            className="px-4 py-1.5 text-[13px] font-medium rounded-md transition-all"
                            style={{
                                background: viewMode === 'week'
                                    ? (isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.9)')
                                    : 'transparent',
                                color: viewMode === 'week'
                                    ? (isDarkMode ? '#fff' : '#1a1a1a')
                                    : (isDarkMode ? '#999' : '#666'),
                                boxShadow: viewMode === 'week' && !isDarkMode
                                    ? '0 1px 3px rgba(0,0,0,0.1)'
                                    : 'none',
                            }}
                        >
                            Week
                        </button>
                        <button
                            onClick={() => setViewMode('month')}
                            className="px-4 py-1.5 text-[13px] font-medium rounded-md transition-all"
                            style={{
                                background: viewMode === 'month'
                                    ? (isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.9)')
                                    : 'transparent',
                                color: viewMode === 'month'
                                    ? (isDarkMode ? '#fff' : '#1a1a1a')
                                    : (isDarkMode ? '#999' : '#666'),
                                boxShadow: viewMode === 'month' && !isDarkMode
                                    ? '0 1px 3px rgba(0,0,0,0.1)'
                                    : 'none',
                            }}
                        >
                            Month
                        </button>
                    </div>
                </div>

                {/* Navigation row */}
                <div className="flex justify-end gap-3">
                    <button
                        onClick={navigatePrev}
                        className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors"
                        style={{
                            background: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
                        }}
                        aria-label={`Previous ${viewMode}`}
                    >
                        <ChevronLeft size={18} style={{ color: '#007AFF' }} />
                    </button>
                    <button
                        onClick={navigateNext}
                        className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors"
                        style={{
                            background: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
                        }}
                        aria-label={`Next ${viewMode}`}
                    >
                        <ChevronRight size={18} style={{ color: '#007AFF' }} />
                    </button>
                </div>
            </div>

            {/* Calendar Grid */}
            {viewMode === 'week' ? (
                <WeekView
                    weekDays={weekDays}
                    today={today}
                    selectedDate={selectedDate}
                    tasksWithDue={tasksWithDue}
                    categories={categories}
                    isDarkMode={isDarkMode}
                    slideDirection={slideDirection}
                    handleDateClick={handleDateClick}
                    handleKeyDown={handleKeyDown}
                    handleTouchStart={handleTouchStart}
                    handleTouchMove={handleTouchMove}
                    handleTouchEnd={handleTouchEnd}
                />
            ) : (
                <MonthView
                    calendarDays={calendarDays}
                    currentDate={currentDate}
                    today={today}
                    selectedDate={selectedDate}
                    tasksWithDue={tasksWithDue}
                    categories={categories}
                    isDarkMode={isDarkMode}
                    slideDirection={slideDirection}
                    handleDateClick={handleDateClick}
                    handleKeyDown={handleKeyDown}
                    handleTouchStart={handleTouchStart}
                    handleTouchMove={handleTouchMove}
                    handleTouchEnd={handleTouchEnd}
                />
            )}

            {/* Task Sections with Smart Grouping */}
            {hasAnyTasks ? (
                viewMode === 'week' ? (
                    <>
                        {WEEK_GROUP_ORDER.map(groupKey => (
                            <div key={groupKey}>
                                {renderTaskSection(WEEK_GROUP_TITLES[groupKey], weekGroups[groupKey])}
                            </div>
                        ))}
                    </>
                ) : (
                    <>
                        {MONTH_GROUP_ORDER.map(groupKey => (
                            <div key={groupKey}>
                                {renderTaskSection(MONTH_GROUP_TITLES[groupKey], monthGroups[groupKey])}
                            </div>
                        ))}
                    </>
                )
            ) : (
                renderEmptyState()
            )}

            {/* CSS for slide animations */}
            <style jsx>{`
                @keyframes slideInLeft {
                    from {
                        transform: translateX(30px);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                @keyframes slideInRight {
                    from {
                        transform: translateX(-30px);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                .animate-slide-in-right {
                    animation: slideInRight 0.3s ease-out;
                }

                .date-cell {
                    cursor: pointer;
                    transition: background 0.15s ease, transform 0.1s ease;
                    user-select: none;
                    -webkit-tap-highlight-color: transparent;
                    outline: none;
                }

                .date-cell:hover:not(.not-clickable) {
                    background: ${isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)'};
                    border-radius: 10px;
                }

                .date-cell:active:not(.not-clickable) {
                    transform: scale(0.96);
                }

                .date-cell.selected {
                    background: #4a9eff !important;
                    color: #ffffff !important;
                    font-weight: 600;
                    border-radius: 10px;
                }

                .date-cell.selected:hover {
                    background: #3a8edf !important;
                }

                .date-cell.not-clickable:hover {
                    background: transparent;
                }
            `}</style>
        </div>
    );
}

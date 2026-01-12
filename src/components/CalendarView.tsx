'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { Item, Category, LogEntry } from '@/lib/types';
import {
    getWeekStart,
    addDays,
    addMonths,
    dateToString,
    formatMonthYear,
    getWeekDays,
    getCalendarDays,
    isSameDay,
    parseDateOnly,
    getTodayDateString,
    groupTasksForWeekViewSmart,
    groupTasksForMonthViewSmart,
    getTasksForDay,
    TaskWithDue,
    formatDisplayDate,
    WeekTaskGroup,
    MonthTaskGroup,
    diffDaysDateOnly,
} from '@/lib/dateUtils';
import { getCategoryColors } from '@/lib/colorUtils';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

export type CalendarViewMode = 'week' | 'month';

interface CalendarViewProps {
    items: Item[];
    categories: Category[];
    allLogs: Record<string, LogEntry[]>;
    selectedCategory: string | null;
    searchQuery: string;
}

// Day labels for week view
const WEEKDAY_LABELS_SHORT = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const WEEKDAY_LABELS_MINI = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

// Smart grouping section titles
const WEEK_GROUP_TITLES: Record<WeekTaskGroup, string> = {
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

const MONTH_GROUP_TITLES: Record<MonthTaskGroup, string> = {
    overdue: 'Overdue',
    thisMonth: 'This Month',
    nextMonth: 'Next Month',
    inAFewMonths: 'In a Few Months',
    laterThisYear: 'Later This Year',
    nextYear: 'Next Year',
    wayOut: 'Way Out',
};

// Order for rendering groups
const WEEK_GROUP_ORDER: WeekTaskGroup[] = [
    'overdue', 'thisWeek', 'nextWeek', 'inACoupleWeeks', 'nextMonth',
    'inAFewMonths', 'laterThisYear', 'nextYear', 'wayOut'
];

const MONTH_GROUP_ORDER: MonthTaskGroup[] = [
    'overdue', 'thisMonth', 'nextMonth', 'inAFewMonths',
    'laterThisYear', 'nextYear', 'wayOut'
];

export function CalendarView({
    items,
    categories,
    allLogs,
    selectedCategory,
    searchQuery,
}: CalendarViewProps) {
    // State
    const [viewMode, setViewMode] = useState<CalendarViewMode>(() => {
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem('ago-calendar-view-mode');
            if (stored === 'week' || stored === 'month') return stored;
        }
        return 'week';
    });

    const [currentDate, setCurrentDate] = useState(() => {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), today.getDate());
    });

    const [isDarkMode, setIsDarkMode] = useState(false);
    const [slideDirection, setSlideDirection] = useState<'left' | 'right' | null>(null);

    // Touch handling refs for swipe navigation
    const touchStartX = useRef<number>(0);
    const touchStartY = useRef<number>(0);
    const isSwiping = useRef<boolean>(false);

    // Persist view mode
    useEffect(() => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('ago-calendar-view-mode', viewMode);
        }
    }, [viewMode]);

    // Detect dark mode
    useEffect(() => {
        const checkDarkMode = () => {
            setIsDarkMode(document.documentElement.classList.contains('dark'));
        };
        checkDarkMode();
        const observer = new MutationObserver(checkDarkMode);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        return () => observer.disconnect();
    }, []);

    // Calculate tasks with due dates
    const tasksWithDue = useMemo(() => {
        const result: TaskWithDue[] = [];

        for (const item of items) {
            // Only include items with reminders/due dates
            if (!item.reminder?.enabled || !item.reminder.nextDue) continue;

            // Apply category filter
            if (selectedCategory && item.categoryId !== selectedCategory) continue;

            // Apply search filter
            if (searchQuery.trim()) {
                const query = searchQuery.toLowerCase().trim();
                const category = categories.find(c => c.id === item.categoryId);
                const categoryName = category?.name || '';
                const titleMatch = item.title.toLowerCase().includes(query);
                const categoryMatch = categoryName.toLowerCase().includes(query);
                const itemLogs = allLogs[item.id] || [];
                const noteMatch = itemLogs.some(log => log.note?.toLowerCase().includes(query));
                if (!titleMatch && !categoryMatch && !noteMatch) continue;
            }

            const lastLog = allLogs[item.id]?.[0];

            result.push({
                id: item.id,
                title: item.title,
                categoryId: item.categoryId,
                dueDate: parseDateOnly(item.reminder.nextDue),
                dueDateStr: item.reminder.nextDue,
                lastDone: lastLog?.date || null,
                interval: item.reminder.interval,
                intervalUnit: item.reminder.intervalUnit,
            });
        }

        return result;
    }, [items, allLogs, selectedCategory, searchQuery, categories]);

    // Calculate week/month boundaries
    const today = useMemo(() => {
        const todayStr = getTodayDateString();
        return parseDateOnly(todayStr);
    }, []);

    const weekStart = useMemo(() => getWeekStart(currentDate), [currentDate]);
    const weekDays = useMemo(() => getWeekDays(weekStart), [weekStart]);
    const calendarDays = useMemo(() =>
        getCalendarDays(currentDate.getFullYear(), currentDate.getMonth()),
        [currentDate]
    );

    // Group tasks with smart grouping
    const weekGroups = useMemo(() =>
        groupTasksForWeekViewSmart(tasksWithDue, weekStart, today),
        [tasksWithDue, weekStart, today]
    );

    const monthGroups = useMemo(() =>
        groupTasksForMonthViewSmart(tasksWithDue, currentDate.getMonth(), currentDate.getFullYear(), today),
        [tasksWithDue, currentDate, today]
    );

    // Navigation handlers
    const navigatePrev = () => {
        if (viewMode === 'week') {
            setCurrentDate(prev => addDays(prev, -7));
        } else {
            setCurrentDate(prev => addMonths(prev, -1));
        }
    };

    const navigateNext = () => {
        if (viewMode === 'week') {
            setCurrentDate(prev => addDays(prev, 7));
        } else {
            setCurrentDate(prev => addMonths(prev, 1));
        }
    };

    // Swipe gesture handlers
    const handleTouchStart = (e: React.TouchEvent) => {
        touchStartX.current = e.touches[0].clientX;
        touchStartY.current = e.touches[0].clientY;
        isSwiping.current = false;
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (isSwiping.current) return;

        const deltaX = e.touches[0].clientX - touchStartX.current;
        const deltaY = e.touches[0].clientY - touchStartY.current;

        // If horizontal movement > vertical and exceeds threshold, start swipe
        if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 10) {
            isSwiping.current = true;
        }
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        const deltaX = e.changedTouches[0].clientX - touchStartX.current;
        const SWIPE_THRESHOLD = 50;

        if (Math.abs(deltaX) >= SWIPE_THRESHOLD) {
            if (deltaX > 0) {
                // Swipe right → previous
                setSlideDirection('right');
                navigatePrev();
            } else {
                // Swipe left → next
                setSlideDirection('left');
                navigateNext();
            }
            // Clear animation after transition
            setTimeout(() => setSlideDirection(null), 300);
        }
    };

    // Get category color for a task
    const getCategoryColor = (categoryId: string): string => {
        const category = categories.find(c => c.id === categoryId);
        if (category?.color) return category.color;
        return '#6B7280'; // Default gray
    };

    // Render task dot
    const renderDot = (task: TaskWithDue, index: number) => {
        const color = getCategoryColor(task.categoryId);
        return (
            <div
                key={`${task.id}-${index}`}
                className="w-[5px] h-[5px] rounded-full"
                style={{ backgroundColor: color }}
            />
        );
    };

    // Get animation class for slide
    const getSlideClass = () => {
        if (slideDirection === 'left') return 'animate-slide-in-left';
        if (slideDirection === 'right') return 'animate-slide-in-right';
        return '';
    };

    // Render week view
    const renderWeekView = () => (
        <div
            className={`rounded-xl p-3 mb-5 ${getSlideClass()}`}
            style={{
                background: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)'
            }}
        >
            <div className="grid grid-cols-7 gap-2">
                {weekDays.map((day, index) => {
                    const isToday = isSameDay(day, today);
                    const dayTasks = getTasksForDay(tasksWithDue, day);
                    const visibleDots = dayTasks.slice(0, 3);
                    const hasMore = dayTasks.length > 3;

                    return (
                        <div key={index} className="flex flex-col items-center">
                            {/* Day label */}
                            <div
                                className="text-[11px] font-semibold mb-1"
                                style={{ color: isDarkMode ? '#666' : '#888' }}
                            >
                                {WEEKDAY_LABELS_SHORT[index]}
                            </div>

                            {/* Day number */}
                            <div
                                className="w-10 h-10 rounded-full flex items-center justify-center text-[16px] font-medium mb-1"
                                style={{
                                    background: isToday
                                        ? '#007AFF'
                                        : isDarkMode
                                            ? 'rgba(255,255,255,0.05)'
                                            : 'rgba(0,0,0,0.04)',
                                    color: isToday
                                        ? '#000'
                                        : isDarkMode
                                            ? '#fff'
                                            : '#1a1a1a',
                                }}
                            >
                                {day.getDate()}
                            </div>

                            {/* Task dots */}
                            <div className="flex gap-[3px] flex-wrap justify-center min-h-[11px]">
                                {visibleDots.map((task, i) => renderDot(task, i))}
                                {hasMore && (
                                    <div
                                        className="text-[9px] font-medium"
                                        style={{ color: isDarkMode ? '#666' : '#999' }}
                                    >
                                        +
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );

    // Render month view
    const renderMonthView = () => (
        <div className={`mb-5 ${getSlideClass()}`}>
            {/* Weekday labels */}
            <div
                className="grid grid-cols-7 gap-1 mb-2 px-1"
            >
                {WEEKDAY_LABELS_MINI.map((label, index) => (
                    <div
                        key={index}
                        className="text-center text-[12px] font-semibold py-2"
                        style={{ color: isDarkMode ? '#666' : '#888' }}
                    >
                        {label}
                    </div>
                ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-1 px-1">
                {calendarDays.map((day, index) => {
                    const isToday = isSameDay(day, today);
                    const isCurrentMonth = day.getMonth() === currentDate.getMonth();
                    const dayTasks = getTasksForDay(tasksWithDue, day);
                    const visibleDots = dayTasks.slice(0, 4);
                    const hasMore = dayTasks.length > 4;

                    return (
                        <div
                            key={index}
                            className="aspect-square rounded-lg p-1 flex flex-col items-center"
                            style={{
                                background: isToday
                                    ? 'rgba(0, 122, 255, 0.2)'
                                    : isDarkMode
                                        ? 'rgba(255,255,255,0.05)'
                                        : 'rgba(0,0,0,0.03)',
                                border: isToday ? '2px solid #007AFF' : 'none',
                                opacity: isCurrentMonth ? 1 : 0.3,
                            }}
                        >
                            {/* Day number */}
                            <div
                                className="text-[14px] font-medium mb-0.5"
                                style={{
                                    color: isDarkMode ? '#fff' : '#1a1a1a'
                                }}
                            >
                                {day.getDate()}
                            </div>

                            {/* Task dots */}
                            <div className="flex gap-[2px] flex-wrap justify-center">
                                {visibleDots.map((task, i) => renderDot(task, i))}
                                {hasMore && (
                                    <div
                                        className="text-[8px] font-medium"
                                        style={{ color: isDarkMode ? '#666' : '#999' }}
                                    >
                                        +{dayTasks.length - 4}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );

    // Render task section with new card layout
    const renderTaskSection = (title: string, tasks: TaskWithDue[]) => {
        if (tasks.length === 0) return null;

        const taskCount = tasks.length === 1 ? '1 task' : `${tasks.length} tasks`;

        // Calculate urgency for a task based on days until due
        const getTaskUrgency = (dueDateStr: string): 'overdue' | 'urgent' | 'warning' | 'normal' => {
            const todayStr = getTodayDateString();
            const daysUntil = -diffDaysDateOnly(todayStr, dueDateStr);

            if (daysUntil < 0) return 'overdue';
            if (daysUntil <= 3) return 'urgent';
            if (daysUntil <= 7) return 'warning';
            return 'normal';
        };

        return (
            <div className="task-section">
                {/* Section header */}
                <div className="section-header">
                    <h3 className="section-title">
                        {title}
                    </h3>
                    <span className="section-count">
                        {taskCount}
                    </span>
                </div>

                {/* Task cards with new layout */}
                {tasks.map(task => {
                    const category = categories.find(c => c.id === task.categoryId);
                    const categoryName = category?.name || 'Uncategorized';
                    const categoryColors = getCategoryColors(categoryName, category?.color, isDarkMode);

                    // Calculate urgency
                    const urgency = getTaskUrgency(task.dueDateStr);
                    const isOverdue = urgency === 'overdue';
                    const isToday = task.dueDateStr === getTodayDateString();

                    // Format due date display text
                    let dueText = formatDisplayDate(task.dueDateStr);
                    if (isToday) dueText = 'Today';
                    if (isOverdue) dueText = 'Overdue';

                    return (
                        <Link
                            key={task.id}
                            href={`/items/${task.id}`}
                            className="block mb-3"
                        >
                            <div
                                className="rounded-xl p-4"
                                style={{
                                    background: isDarkMode
                                        ? 'rgba(255,255,255,0.05)'
                                        : 'rgba(0,0,0,0.03)',
                                }}
                                data-urgency={urgency}
                            >
                                {/* Row 1: Title and Due Date */}
                                <div className="flex justify-between items-start mb-1.5" style={{ gap: '12px' }}>
                                    <div
                                        className="text-[16px] font-medium truncate flex-1 min-w-0"
                                        style={{ color: isDarkMode ? '#fff' : '#1a1a1a' }}
                                    >
                                        {task.title}
                                    </div>
                                    <div className="task-due-date" data-urgency={urgency}>
                                        <span className="due-label">Due:</span>
                                        <span className="due-value">{dueText}</span>
                                    </div>
                                </div>

                                {/* Row 2: Category Badge and Last Date */}
                                <div className="flex items-center" style={{ gap: '8px' }}>
                                    <span
                                        className="text-[11px] font-semibold uppercase px-2.5 py-1.5 rounded-md"
                                        style={{
                                            backgroundColor: categoryColors.backgroundColor,
                                            color: categoryColors.color,
                                            letterSpacing: '0.5px',
                                        }}
                                    >
                                        {categoryName}
                                    </span>
                                    {task.lastDone && (
                                        <>
                                            <span style={{ color: '#666' }}>·</span>
                                            <span className="text-[13px]" style={{ color: '#666' }}>
                                                Last: {formatDisplayDate(task.lastDone)}
                                            </span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </Link>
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
        <div
            className="pb-4"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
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
            {viewMode === 'week' ? renderWeekView() : renderMonthView()}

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
                .animate-slide-in-left {
                    animation: slideInLeft 0.3s ease-out;
                }
                .animate-slide-in-right {
                    animation: slideInRight 0.3s ease-out;
                }
            `}</style>
        </div>
    );
}

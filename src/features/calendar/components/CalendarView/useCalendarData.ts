import { useState, useMemo, useEffect, useRef } from 'react';
import { Item, Category, LogEntry } from '@/lib/types';
import {
    getWeekStart,
    addDays,
    addMonths,
    getWeekDays,
    getCalendarDays,
    parseDateOnly,
    getTodayDateString,
    groupTasksForWeekViewSmart,
    groupTasksForMonthViewSmart,
    TaskWithDue,
} from '@/shared/utils/dateUtils';

export type CalendarViewMode = 'week' | 'month';

interface UseCalendarDataProps {
    items: Item[];
    categories: Category[];
    allLogs: Record<string, LogEntry[]>;
    selectedCategory: string | null;
    searchQuery: string;
}

export function useCalendarData({
    items,
    categories,
    allLogs,
    selectedCategory,
    searchQuery,
}: UseCalendarDataProps) {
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

    const [selectedDate, setSelectedDate] = useState<string | null>(null);

    const [isDarkMode, setIsDarkMode] = useState(false);
    const [slideDirection, setSlideDirection] = useState<'left' | 'right' | null>(null);

    // Touch handling refs for swipe navigation
    const touchStartX = useRef<number>(0);
    const touchStartY = useRef<number>(0);
    const isSwiping = useRef<boolean>(false);
    const hasStartedVerticalScroll = useRef<boolean>(false);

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
                const itemNotesMatch = item.notes?.text?.toLowerCase().includes(query) || false;
                const itemLogs = allLogs[item.id] || [];
                const noteMatch = itemLogs.some(log => log.note?.toLowerCase().includes(query));
                if (!titleMatch && !categoryMatch && !itemNotesMatch && !noteMatch) continue;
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

    // Create items map for quick lookup
    const itemsMap = useMemo(() => {
        const map = new Map<string, Item>();
        for (const item of items) {
            map.set(item.id, item);
        }
        return map;
    }, [items]);

    // Navigation handlers
    const navigatePrev = () => {
        setSelectedDate(null); // Clear selection on navigation
        if (viewMode === 'week') {
            setCurrentDate(prev => addDays(prev, -7));
        } else {
            setCurrentDate(prev => addMonths(prev, -1));
        }
    };

    const navigateNext = () => {
        setSelectedDate(null); // Clear selection on navigation
        if (viewMode === 'week') {
            setCurrentDate(prev => addDays(prev, 7));
        } else {
            setCurrentDate(prev => addMonths(prev, 1));
        }
    };

    // Date selection handler
    const handleDateClick = (dateStr: string) => {
        if (selectedDate === dateStr) {
            setSelectedDate(null);
        } else {
            setSelectedDate(dateStr);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent, dateStr: string) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleDateClick(dateStr);
        }
    };

    // Swipe gesture handlers
    const handleTouchStart = (e: React.TouchEvent) => {
        touchStartX.current = e.touches[0].clientX;
        touchStartY.current = e.touches[0].clientY;
        isSwiping.current = false;
        hasStartedVerticalScroll.current = false;
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (isSwiping.current || hasStartedVerticalScroll.current) return;

        const deltaX = e.touches[0].clientX - touchStartX.current;
        const deltaY = e.touches[0].clientY - touchStartY.current;

        const absX = Math.abs(deltaX);
        const absY = Math.abs(deltaY);

        // If vertical movement is dominant, lock out swipe navigation for this gesture
        if (absY > 10 && absY > absX) {
            hasStartedVerticalScroll.current = true;
            return;
        }

        // Only start swiping if horizontal movement is significant and dominant
        if (absX > 25 && absX > absY * 2) {
            isSwiping.current = true;
        }
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (!isSwiping.current) return;

        const deltaX = e.changedTouches[0].clientX - touchStartX.current;
        const SWIPE_THRESHOLD = 80;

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

    return {
        // State
        viewMode,
        setViewMode,
        currentDate,
        selectedDate,
        isDarkMode,
        slideDirection,

        // Computed values
        tasksWithDue,
        today,
        weekStart,
        weekDays,
        calendarDays,
        weekGroups,
        monthGroups,
        itemsMap,

        // Handlers
        navigatePrev,
        navigateNext,
        handleDateClick,
        handleKeyDown,
        handleTouchStart,
        handleTouchMove,
        handleTouchEnd,
    };
}

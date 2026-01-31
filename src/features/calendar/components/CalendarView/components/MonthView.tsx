import {
    isSameDay,
    dateToString,
    getTasksForDay,
    TaskWithDue,
} from '@/shared/utils/dateUtils';
import { Category } from '@/lib/types';
import { getCategoryColor, getSlideClass } from '../utils/calendarHelpers';
import { WEEKDAY_LABELS_MINI } from '../utils/constants';

interface MonthViewProps {
    calendarDays: Date[];
    currentDate: Date;
    today: Date;
    selectedDate: string | null;
    tasksWithDue: TaskWithDue[];
    categories: Category[];
    isDarkMode: boolean;
    slideDirection: 'left' | 'right' | null;
    handleDateClick: (dateStr: string) => void;
    handleKeyDown: (e: React.KeyboardEvent, dateStr: string) => void;
    handleTouchStart: (e: React.TouchEvent) => void;
    handleTouchMove: (e: React.TouchEvent) => void;
    handleTouchEnd: (e: React.TouchEvent) => void;
}

export function MonthView({
    calendarDays,
    currentDate,
    today,
    selectedDate,
    tasksWithDue,
    categories,
    isDarkMode,
    slideDirection,
    handleDateClick,
    handleKeyDown,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
}: MonthViewProps) {
    return (
        <div
            className={`mb-5 ${getSlideClass(slideDirection)}`}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            {/* Weekday labels */}
            <div className="grid grid-cols-7 gap-1 mb-2 px-1">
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
                    const dateStr = dateToString(day);
                    const isSelected = selectedDate === dateStr;
                    const dayTasks = getTasksForDay(tasksWithDue, day);
                    const visibleDots = dayTasks.slice(0, 4);
                    const hasMore = dayTasks.length > 4;

                    const isClickable = isCurrentMonth;

                    return (
                        <div
                            key={index}
                            className={`aspect-square rounded-lg p-1 flex flex-col items-center date-cell ${isSelected ? 'selected' : ''} ${!isClickable ? 'not-clickable' : ''}`}
                            onClick={isClickable ? () => handleDateClick(dateStr) : undefined}
                            onKeyDown={isClickable ? (e) => handleKeyDown(e, dateStr) : undefined}
                            role={isClickable ? "button" : undefined}
                            tabIndex={isClickable ? 0 : -1}
                            aria-label={day.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                            aria-pressed={isClickable ? isSelected : undefined}
                            data-date={dateStr}
                            data-has-tasks={dayTasks.length > 0 ? 'true' : undefined}
                            style={{
                                background: isSelected
                                    ? '#007AFF'
                                    : isToday
                                        ? (isDarkMode ? 'rgba(0, 122, 255, 0.4)' : 'rgba(0, 122, 255, 0.2)')
                                        : isDarkMode
                                            ? 'rgba(255,255,255,0.05)'
                                            : 'rgba(0,0,0,0.03)',
                                border: isToday && !isSelected ? '2px solid #007AFF' : 'none',
                                opacity: isCurrentMonth ? 1 : 0.3,
                                cursor: isClickable ? 'pointer' : 'default',
                            }}
                        >
                            {/* Day number */}
                            <div
                                className="text-[14px] font-medium mb-0.5"
                                style={{
                                    color: isSelected ? '#fff' : (isDarkMode ? '#fff' : '#1a1a1a')
                                }}
                            >
                                {day.getDate()}
                            </div>

                            {/* Task dots */}
                            <div className="flex gap-[2px] flex-wrap justify-center">
                                {visibleDots.map((task, i) => (
                                    <div
                                        key={`${task.id}-${i}`}
                                        className="w-[1.5px] h-[1.5px] rounded-full"
                                        style={{ backgroundColor: isSelected ? '#fff' : getCategoryColor(task.categoryId, categories) }}
                                    />
                                ))}
                                {hasMore && (
                                    <div
                                        className="text-[8px] font-medium"
                                        style={{ color: isSelected ? '#fff' : (isDarkMode ? '#666' : '#999') }}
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
}

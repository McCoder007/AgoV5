import {
    isSameDay,
    dateToString,
    getTasksForDay,
    TaskWithDue,
} from '@/shared/utils/dateUtils';
import { Category } from '@/lib/types';
import { getCategoryColor, getSlideClass } from '../utils/calendarHelpers';
import { WEEKDAY_LABELS_SHORT } from '../utils/constants';

interface WeekViewProps {
    weekDays: Date[];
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

export function WeekView({
    weekDays,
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
}: WeekViewProps) {
    return (
        <div
            className={`rounded-xl p-3 mb-5 ${getSlideClass(slideDirection)}`}
            style={{
                background: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)'
            }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            <div className="grid grid-cols-7 gap-2">
                {weekDays.map((day, index) => {
                    const isToday = isSameDay(day, today);
                    const dateStr = dateToString(day);
                    const isSelected = selectedDate === dateStr;
                    const dayTasks = getTasksForDay(tasksWithDue, day);
                    const visibleDots = dayTasks.slice(0, 3);
                    const hasMore = dayTasks.length > 3;

                    return (
                        <div
                            key={index}
                            className={`flex flex-col items-center date-cell ${isSelected ? 'selected' : ''} ${dayTasks.length > 0 ? 'has-tasks' : ''}`}
                            onClick={() => handleDateClick(dateStr)}
                            onKeyDown={(e) => handleKeyDown(e, dateStr)}
                            role="button"
                            tabIndex={0}
                            aria-label={day.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                            aria-pressed={isSelected}
                            data-date={dateStr}
                            data-has-tasks={dayTasks.length > 0 ? 'true' : undefined}
                        >
                            {/* Day label */}
                            <div
                                className="text-[11px] font-semibold mb-1"
                                style={{ color: isDarkMode ? '#666' : '#888' }}
                            >
                                {WEEKDAY_LABELS_SHORT[index]}
                            </div>

                            {/* Day number */}
                            <div
                                className="w-10 h-10 rounded-full flex items-center justify-center text-[16px] font-medium mb-1 transition-all"
                                style={{
                                    background: isSelected
                                        ? '#007AFF'
                                        : isToday
                                            ? (isDarkMode ? 'rgba(0, 122, 255, 0.4)' : 'rgba(0, 122, 255, 0.2)')
                                            : isDarkMode
                                                ? 'rgba(255,255,255,0.05)'
                                                : 'rgba(0,0,0,0.04)',
                                    color: isSelected
                                        ? '#fff'
                                        : isToday
                                            ? (isDarkMode ? '#fff' : '#007AFF')
                                            : isDarkMode
                                                ? '#fff'
                                                : '#1a1a1a',
                                    fontWeight: isSelected ? '600' : '500',
                                    border: isToday && !isSelected ? '2px solid #007AFF' : 'none',
                                }}
                            >
                                {day.getDate()}
                            </div>

                            {/* Task dots */}
                            <div className="flex gap-[3px] flex-wrap justify-center min-h-[11px] relative">
                                {visibleDots.map((task, i) => (
                                    <div
                                        key={`${task.id}-${i}`}
                                        className="w-[5px] h-[5px] rounded-full"
                                        style={{ backgroundColor: isSelected ? '#fff' : getCategoryColor(task.categoryId, categories) }}
                                    />
                                ))}
                                {hasMore && (
                                    <div
                                        className="text-[9px] font-medium"
                                        style={{ color: isSelected ? '#fff' : (isDarkMode ? '#666' : '#999') }}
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
}

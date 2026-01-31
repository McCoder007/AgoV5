'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { motion, useMotionValue } from 'framer-motion';
import { useDataContext } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import {
    diffDaysDateOnly,
    getTodayDateString,
    intervalToDays,
    getTaskStatus,
    getCardBgClass,
    getStatusPillClass,
} from '@/shared/utils/dateUtils';
import Link from 'next/link';
import { SwipeableTaskItemProps, springTransition } from './types';
import { useSwipeGesture } from './hooks/useSwipeGesture';
import { useTaskActions } from './hooks/useTaskActions';
import { SwipeBackground } from './components/SwipeBackground';
import { TaskContent } from './components/TaskContent';

export * from './types';

export function SwipeableTaskItem({ item, onDone, density, isHighlighted, listViewType }: SwipeableTaskItemProps) {
    const { categories, allLogs, reloadLogsForItem } = useDataContext();
    const { isDarkMode } = useTheme();

    // Get last log from shared context
    const itemLogs = allLogs[item.id] || [];
    const lastLog = itemLogs[0];

    const [showHighlight, setShowHighlight] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Handle highlight and scroll
    useEffect(() => {
        if (isHighlighted && containerRef.current) {
            const timer = setTimeout(() => {
                containerRef.current?.scrollIntoView({ behavior: 'instant', block: 'center' });
                setShowHighlight(true);
            }, 100);
            return () => clearTimeout(timer);
        } else {
            setShowHighlight(false);
        }
    }, [isHighlighted]);

    const category = categories.find(c => c.id === item.categoryId);

    // Calculate days since last done
    let daysSince: number | null = null;
    if (lastLog) {
        const diff = diffDaysDateOnly(getTodayDateString(), lastLog.date);
        daysSince = diff;
    }

    // Reminder/recurring status
    const hasReminder = !!(item.reminder?.enabled && item.reminder.interval > 0);
    const nextDueStr = hasReminder && item.reminder?.nextDue ? item.reminder.nextDue : null;

    const intervalDays = hasReminder
        ? intervalToDays(item.reminder!.interval, item.reminder!.intervalUnit)
        : 0;

    const { status, statusText, color } = getTaskStatus(!!hasReminder, daysSince, nextDueStr, intervalDays);
    const cardBgClass = getCardBgClass(color);
    const statusPillClass = getStatusPillClass(color);

    // Create motion value directly here to avoid circular dependency
    const x = useMotionValue(0);

    // Task actions hook
    const taskActions = useTaskActions({
        itemId: item.id,
        lastLog,
        categoryColor: category?.color,
        x,
        reloadLogsForItem,
        onDone,
    });

    // Swipe gesture hook
    const {
        isDragging,
        completeBackgroundOpacity,
        undoBackgroundOpacity,
        checkIconScale,
        undoIconScale,
        checkIconOpacity,
        undoIconOpacity,
        handleDragStart,
        handleDragEnd,
        handleLinkClick,
    } = useSwipeGesture({
        x,
        onSwipeRight: taskActions.triggerCompletion,
        onSwipeLeft: taskActions.triggerUndo,
        canSwipeLeft: !!lastLog,
    });

    const isCompact = density === 'compact';

    return (
        <motion.div
            ref={containerRef}
            layout
            initial={{ height: 0, opacity: 0, scale: 0.95 }}
            animate={{
                height: taskActions.isExiting ? 0 : 'auto',
                opacity: taskActions.isExiting ? 0 : 1,
                scale: taskActions.isExiting ? 0.95 : 1,
                marginBottom: taskActions.isExiting ? 0 : (isCompact ? 6 : 12)
            }}
            exit={{ height: 0, opacity: 0, scale: 0.95, marginBottom: 0 }}
            transition={{
                layout: springTransition,
                height: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
                opacity: { duration: 0.2 },
                scale: { duration: 0.2 },
                marginBottom: { duration: 0.3 }
            }}
            className="relative overflow-hidden"
            data-due-date={nextDueStr || 'none'}
            data-category={category?.name.toLowerCase() || 'uncategorized'}
            style={{
                zIndex: isDragging ? 50 : showHighlight ? 10 : 0,
            }}
        >
            <SwipeBackground
                isDarkMode={isDarkMode}
                completeBackgroundOpacity={completeBackgroundOpacity}
                undoBackgroundOpacity={undoBackgroundOpacity}
                checkIconScale={checkIconScale}
                undoIconScale={undoIconScale}
                checkIconOpacity={checkIconOpacity}
                undoIconOpacity={undoIconOpacity}
                isStampActive={taskActions.isStampActive}
                x={x}
                particles={taskActions.particles}
                particlesActive={taskActions.particlesActive}
            />

            {/* Draggable Task Card */}
            <motion.div
                drag="x"
                dragConstraints={{ left: -100, right: 100 }}
                dragElastic={0.2}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                style={{ x }}
                transition={springTransition}
            >
                <Link
                    href={`/items/${item.id}`}
                    prefetch={true}
                    className="block"
                    onClick={(e) => {
                        if (taskActions.isCompleting) {
                            e.preventDefault();
                            e.stopPropagation();
                            return;
                        }
                        handleLinkClick(e);
                    }}
                >
                    <div
                        className={`group relative overflow-hidden border cursor-grab active:cursor-grabbing bg-white dark:bg-[#1C1C1E] ${isCompact ? 'rounded-xl px-3.5 py-2.5' : 'rounded-xl px-3.5 py-3'}`}
                        style={{
                            borderColor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.1)',
                            touchAction: 'pan-y',
                            willChange: 'transform',
                            WebkitUserSelect: 'none',
                            userSelect: 'none',
                            WebkitBackfaceVisibility: 'hidden',
                            backfaceVisibility: 'hidden'
                        }}
                    >
                        <div className="pointer-events-none">
                            <TaskContent
                                item={item}
                                category={category}
                                lastLog={lastLog}
                                daysSince={daysSince}
                                hasReminder={hasReminder}
                                nextDueStr={nextDueStr}
                                color={color}
                                statusText={statusText}
                                statusPillClass={statusPillClass}
                                isDarkMode={isDarkMode}
                                isCompact={isCompact}
                                listViewType={listViewType}
                            />
                        </div>
                    </div>
                </Link>
            </motion.div>
        </motion.div>
    );
}

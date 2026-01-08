'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Item } from '@/lib/types';
import { useLastLog } from '@/hooks/useData';
import { useDataContext } from '@/contexts/DataContext';
import { diffDaysDateOnly, getTodayDateString, formatDisplayDate, intervalToDays, calculateIntervalProgress, formatIntervalUnit, getTaskStatus, TaskStatusType } from '@/lib/dateUtils';
import { getSwipeGradient, getCategoryColors } from '@/lib/colorUtils';
import { Check, Undo2 } from 'lucide-react';
import Link from 'next/link';
import { logsRepo } from '@/lib/storage/logsRepo';
import { itemService } from '@/lib/storage/itemService';

interface ItemCardProps {
    item: Item;
    onDone?: (actionType?: 'complete' | 'undo') => void;
    density: 'regular' | 'compact';
    isHighlighted?: boolean;
}

interface Particle {
    id: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
}

// Status badge colors for light and dark modes
const STATUS_COLORS: Record<TaskStatusType, { light: { bg: string; text: string }; dark: { bg: string; text: string } }> = {
    overdue: {
        light: { bg: '#fee2e2', text: '#b91c1c' },
        dark: { bg: 'rgba(239, 68, 68, 0.2)', text: '#fca5a5' }
    },
    upcoming: {
        light: { bg: '#fef3c7', text: '#92400e' },
        dark: { bg: 'rgba(245, 158, 11, 0.2)', text: '#fcd34d' }
    },
    ok: {
        light: { bg: '#d1fae5', text: '#065f46' },
        dark: { bg: 'rgba(16, 185, 129, 0.2)', text: '#86efac' }
    },
    neutral: {
        light: { bg: '#f5f5f5', text: '#666666' },
        dark: { bg: 'rgba(107, 114, 128, 0.2)', text: '#9ca3af' }
    }
};

// Status bar colors (same in both modes for high contrast)
const STATUS_BAR_COLORS: Record<TaskStatusType, { light: string; dark: string }> = {
    overdue: { light: '#dc2626', dark: '#dc2626' },
    upcoming: { light: '#f59e0b', dark: '#f59e0b' },
    ok: { light: '#10b981', dark: '#10b981' },
    neutral: { light: '#d1d5db', dark: '#4b5563' }
};

// Progress bar fill colors
const PROGRESS_FILL_COLORS: Record<TaskStatusType, string> = {
    overdue: '#dc2626',
    upcoming: '#f59e0b',
    ok: '#10b981',
    neutral: '#9ca3af'
};

// Category colors from spec
const CATEGORY_COLORS_SPEC: Record<string, { bg: string; text: string }> = {
    HOME: { bg: '#d1f4e0', text: '#0d7d4b' },
    HEALTH: { bg: '#dbeafe', text: '#1e40af' },
    PEOPLE: { bg: '#e9d5ff', text: '#6b21a8' },
    CAR: { bg: '#fce7f3', text: '#9f1239' }
};

export function ItemCard({ item, onDone, density, isHighlighted }: ItemCardProps) {
    const { lastLog, loading, reload } = useLastLog(item.id);
    const { categories } = useDataContext();

    // Swipe State
    const [isDragging, setIsDragging] = useState(false);
    const [isCompleting, setIsCompleting] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [offsetX, setOffsetX] = useState(0);
    const [isStampActive, setIsStampActive] = useState(false);
    const [particles, setParticles] = useState<Particle[]>([]);
    const [particlesActive, setParticlesActive] = useState(false);
    const [showHighlight, setShowHighlight] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(false);

    const dragInfo = useRef({
        startX: 0,
        startY: 0,
        startTime: 0,
        currentX: 0,
        hasCommittedToSwipe: false,
    });

    const containerRef = useRef<HTMLDivElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);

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
    const categoryName = category?.name || 'Uncategorized';
    const swipeGradient = getSwipeGradient(category?.color);

    // Calculate days since last done
    let daysSince: number | null = null;
    let isToday = false;

    if (lastLog) {
        const diff = diffDaysDateOnly(getTodayDateString(), lastLog.date);
        daysSince = diff;
        isToday = diff === 0;
    }

    // Reminder/recurring status
    const hasReminder = item.reminder?.enabled && item.reminder.interval > 0;
    const nextDueStr = hasReminder && item.reminder?.nextDue ? item.reminder.nextDue : null;

    // Progress calculation (also used for status color thresholds)
    const intervalDays = hasReminder
        ? intervalToDays(item.reminder!.interval, item.reminder!.intervalUnit)
        : 0;
    const progress = hasReminder && lastLog
        ? calculateIntervalProgress(lastLog.date, intervalDays)
        : 0;

    // Get task status with interval for percentage-based color thresholds
    const { status, statusText } = getTaskStatus(!!hasReminder, daysSince, nextDueStr, intervalDays);

    const triggerCompletion = useCallback(async () => {
        if (isCompleting) return;
        setIsCompleting(true);

        if ('vibrate' in navigator) {
            navigator.vibrate(50);
        }

        setIsStampActive(true);
        setTimeout(() => setIsStampActive(false), 300);

        const color = category?.color || '#3B82F6';
        const newParticles: Particle[] = Array.from({ length: 8 }).map((_, i) => ({
            id: Date.now() + i,
            x: 0,
            y: 0,
            vx: (Math.random() - 0.5) * 15,
            vy: (Math.random() - 0.5) * 15,
            color
        }));
        setParticles(newParticles);
        setParticlesActive(false);

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                setParticlesActive(true);
            });
        });

        setTimeout(() => {
            setParticles([]);
            setParticlesActive(false);
        }, 800);

        setTimeout(() => {
            setIsCollapsed(true);
            setTimeout(async () => {
                await itemService.completeItem(item.id);
                reload();
                onDone?.('complete');
            }, 300);
        }, 300);
    }, [isCompleting, item.id, reload, onDone, category?.color]);

    const triggerUndo = useCallback(async () => {
        if (!lastLog || isCompleting) return;
        setIsCompleting(true);

        if ('vibrate' in navigator) {
            navigator.vibrate(50);
        }

        setIsStampActive(true);
        setTimeout(() => setIsStampActive(false), 300);

        setTimeout(() => {
            setIsCollapsed(true);
            setTimeout(async () => {
                await logsRepo.delete(lastLog.id);
                await itemService.syncItemNextDue(item.id);
                reload();
                onDone?.('undo');
                setIsCollapsed(false);
                setIsCompleting(false);
                setOffsetX(0);
            }, 300);
        }, 300);
    }, [isCompleting, lastLog, reload, onDone, item.id]);

    const handleDragStart = (clientX: number, clientY: number) => {
        if (isCompleting) return;
        dragInfo.current = {
            startX: clientX,
            startY: clientY,
            startTime: Date.now(),
            currentX: clientX,
            hasCommittedToSwipe: false,
        };
        setIsDragging(true);
    };

    const handleDragMove = (clientX: number, clientY: number) => {
        if (!isDragging || isCompleting) return;

        const diffX = clientX - dragInfo.current.startX;
        const diffY = clientY - dragInfo.current.startY;

        if (!dragInfo.current.hasCommittedToSwipe) {
            const absDiffX = Math.abs(diffX);
            const absDiffY = Math.abs(diffY);

            if (absDiffX >= 12 && absDiffX > absDiffY * 1.5) {
                dragInfo.current.hasCommittedToSwipe = true;
            } else if (absDiffY > 10) {
                setIsDragging(false);
                setOffsetX(0);
                return;
            } else {
                return;
            }
        }

        if (isToday) {
            setOffsetX(Math.min(0, diffX));
        } else {
            setOffsetX(Math.max(0, diffX));
        }

        dragInfo.current.currentX = clientX;
    };

    const handleDragEnd = () => {
        if (!isDragging || isCompleting) return;

        const diff = dragInfo.current.currentX - dragInfo.current.startX;
        const duration = Date.now() - dragInfo.current.startTime;
        const velocity = Math.abs(diff) / duration;

        const thresholdMet = Math.abs(diff) > 120 || (velocity > 0.5 && Math.abs(diff) > 30);

        if (thresholdMet) {
            if (isToday && diff < 0) {
                triggerUndo();
            } else if (!isToday && diff > 0) {
                triggerCompletion();
            } else {
                setOffsetX(0);
            }
        } else {
            setOffsetX(0);
        }

        setIsDragging(false);
    };

    const onMouseDown = (e: React.MouseEvent) => {
        handleDragStart(e.clientX, e.clientY);
    };

    const onTouchStart = (e: React.TouchEvent) => {
        handleDragStart(e.touches[0].clientX, e.touches[0].clientY);
    };

    useEffect(() => {
        if (!isDragging) return;

        const handleMouseMove = (e: MouseEvent) => handleDragMove(e.clientX, e.clientY);
        const handleMouseUp = () => handleDragEnd();
        const handleTouchMove = (e: TouchEvent) => handleDragMove(e.touches[0].clientX, e.touches[0].clientY);
        const handleTouchEnd = () => handleDragEnd();

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        window.addEventListener('touchmove', handleTouchMove, { passive: true });
        window.addEventListener('touchend', handleTouchEnd);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('touchmove', handleTouchMove);
            window.removeEventListener('touchend', handleTouchEnd);
        };
    }, [isDragging]);

    const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
        const dragDist = Math.abs(dragInfo.current.currentX - dragInfo.current.startX);
        if (dragDist >= 5 || isDragging || isCompleting) {
            e.preventDefault();
            e.stopPropagation();
        }
    };

    const isCompact = density === 'compact';

    // Get category pill colors
    const getCategoryPillColors = () => {
        const catColors = getCategoryColors(categoryName, category?.color, isDarkMode);
        return catColors;
    };

    const categoryColors = getCategoryPillColors();
    const statusColors = isDarkMode ? STATUS_COLORS[status].dark : STATUS_COLORS[status].light;
    const statusBarColor = isDarkMode ? STATUS_BAR_COLORS[status].dark : STATUS_BAR_COLORS[status].light;

    // Standard View (Regular density)
    const renderStandardView = () => (
        <div className="flex flex-col gap-2">
            {/* Header Row: Category Tag + Status Badge */}
            <div className="flex items-start justify-between gap-2">
                {/* Category Tag */}
                <span
                    className="inline-block text-[11px] font-semibold uppercase tracking-[0.5px] px-2.5 py-1 rounded-md"
                    style={{
                        backgroundColor: categoryColors.backgroundColor,
                        color: categoryColors.color
                    }}
                >
                    {categoryName}
                </span>

                {/* Status Badge */}
                <span
                    className="inline-block text-[13px] font-semibold px-2.5 py-1 rounded-md whitespace-nowrap"
                    style={{
                        backgroundColor: statusColors.bg,
                        color: statusColors.text
                    }}
                >
                    {statusText}
                </span>
            </div>

            {/* Task Name */}
            <h3 className="text-[22px] font-semibold text-gray-900 dark:text-gray-100 leading-tight line-clamp-2">
                {item.title}
            </h3>

            {/* Progress Section (only for recurring tasks) */}
            {hasReminder && (
                <div className="mt-2">
                    {/* Recurrence + Due Date Row */}
                    <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[13px] text-gray-400 dark:text-gray-500">
                            Every {item.reminder!.interval} {formatIntervalUnit(item.reminder!.interval, item.reminder!.intervalUnit)}
                        </span>
                        {nextDueStr && (
                            <span className="text-[13px] font-medium text-gray-500 dark:text-gray-400">
                                Due: {formatDisplayDate(nextDueStr)}
                            </span>
                        )}
                    </div>

                    {/* Progress Bar */}
                    <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                                width: `${Math.min(100, progress)}%`,
                                backgroundColor: PROGRESS_FILL_COLORS[status]
                            }}
                        />
                    </div>
                </div>
            )}
        </div>
    );

    // Compact View
    const renderCompactView = () => (
        <div className="flex items-center gap-3">
            {/* Status Progress Bar (vertical, fills from bottom) */}
            <div
                className="w-1 h-9 rounded-sm flex-shrink-0 overflow-hidden relative"
                style={{ backgroundColor: isDarkMode ? '#374151' : '#f0f0f0' }}
            >
                <div
                    className="absolute bottom-0 left-0 right-0 rounded-sm transition-all duration-300"
                    style={{
                        height: hasReminder ? `${Math.min(100, progress)}%` : '100%',
                        backgroundColor: statusBarColor
                    }}
                />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                {/* Top Row: Task Name + Category */}
                <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[15px] font-semibold text-gray-900 dark:text-gray-100 truncate flex-1">
                        {item.title}
                    </h3>
                    <span
                        className="inline-block text-[9px] font-semibold uppercase tracking-[0.5px] px-1.5 py-0.5 rounded flex-shrink-0"
                        style={{
                            backgroundColor: categoryColors.backgroundColor,
                            color: categoryColors.color
                        }}
                    >
                        {categoryName}
                    </span>
                </div>

                {/* Bottom Row: Recurrence + Status */}
                <div className="flex items-center justify-between mt-1">
                    <span className="text-[11px] text-gray-400 dark:text-gray-500">
                        {hasReminder ? `Every ${item.reminder!.interval} ${formatIntervalUnit(item.reminder!.interval, item.reminder!.intervalUnit)}` : ''}
                    </span>
                    <span
                        className="text-[11px] font-semibold whitespace-nowrap"
                        style={{ color: statusColors.text }}
                    >
                        {statusText}
                    </span>
                </div>
            </div>
        </div>
    );

    return (
        <div
            ref={containerRef}
            className="relative transition-all duration-300 ease-out overflow-hidden"
            style={{
                height: isCollapsed ? 0 : 'auto',
                opacity: isCollapsed ? 0 : 1,
                marginBottom: isCollapsed ? 0 : (isCompact ? '6px' : '12px'),
            }}
        >
            {/* Swipe Background Layer */}
            <div
                className={`absolute inset-0 rounded-2xl transition-opacity duration-200 flex items-center overflow-hidden ${offsetX < 0 ? 'justify-end px-6' : 'px-6'}`}
                style={{
                    opacity: Math.abs(offsetX) > 30 || isCompleting ? 1 : 0,
                }}
            >
                {/* Background sub-layers for theme-aware gradients */}
                <div
                    className="absolute inset-0 bg-[linear-gradient(270deg,#EF4444,#FEF2F2)] dark:bg-[linear-gradient(270deg,#DC2626,#7F1D1D)]"
                    style={{ opacity: offsetX < 0 ? 1 : 0 }}
                />
                <div
                    className="absolute inset-0"
                    style={{
                        opacity: offsetX >= 0 ? 1 : 0,
                        background: swipeGradient
                    }}
                />
                <div className={`flex items-center gap-3 relative ${offsetX < 0 ? 'flex-row-reverse' : ''}`}>
                    <div
                        className={`flex items-center justify-center rounded-full bg-white/20 transition-transform duration-300 ${isStampActive ? 'scale-[1.3]' : 'scale-100'}`}
                        style={{ width: 40, height: 40 }}
                    >
                        {offsetX < 0 ? <Undo2 size={24} className="text-white" /> : <Check size={24} className="text-white" />}
                    </div>
                    <span className="text-white font-bold text-lg uppercase tracking-wider">
                        {offsetX < 0 ? 'Undo' : 'Complete'}
                    </span>

                    {/* Particles (only for complete) */}
                    {offsetX >= 0 && particles.map(p => (
                        <div
                            key={p.id}
                            className="absolute rounded-full pointer-events-none"
                            style={{
                                width: 6,
                                height: 6,
                                backgroundColor: p.color,
                                left: 20,
                                top: 20,
                                transform: particlesActive ? `translate(${p.vx * 4}px, ${p.vy * 4}px)` : 'translate(0, 0)',
                                transition: 'transform 0.8s cubic-bezier(0, 0, 0.2, 1), opacity 0.8s',
                                opacity: particlesActive ? 0 : 1,
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* Task Card */}
            <Link
                href={`/items/${item.id}`}
                prefetch={true}
                className="block"
                onClick={handleLinkClick}
            >
                <div
                    ref={cardRef}
                    className={`group relative overflow-hidden border cursor-grab active:cursor-grabbing bg-white dark:bg-[#111827] border-black/10 dark:border-white/12 shadow-[0_1px_3px_rgba(0,0,0,0.08)] dark:shadow-none ${isCompact
                        ? 'rounded-xl px-3.5 py-2.5'
                        : 'rounded-2xl px-5 py-5'
                        }`}
                    style={{
                        transform: isCompleting
                            ? (offsetX < 0 ? 'translate3d(-110%, 0, 0)' : 'translate3d(110%, 0, 0)')
                            : `translate3d(${offsetX + (isHighlighted && !showHighlight ? -20 : 0)}px, 0, 0)`,
                        transitionProperty: 'transform, opacity',
                        transitionDuration: isDragging ? '0ms' : '400ms',
                        transitionTimingFunction: (!isDragging && !isCompleting) ? 'cubic-bezier(0.34, 1.56, 0.64, 1)' : 'cubic-bezier(0.4, 0, 0.2, 1)',
                        opacity: (isHighlighted && !showHighlight) ? 0 : (isToday ? 0.7 : 1),
                        zIndex: showHighlight ? 10 : 0,
                        touchAction: 'pan-y',
                        willChange: 'transform, opacity',
                        WebkitUserSelect: 'none',
                        userSelect: 'none',
                        WebkitBackfaceVisibility: 'hidden',
                        backfaceVisibility: 'hidden'
                    }}
                    onMouseDown={onMouseDown}
                    onTouchStart={onTouchStart}
                >
                    <div className="pointer-events-none">
                        {isCompact ? renderCompactView() : renderStandardView()}
                    </div>
                </div>
            </Link>
        </div>
    );
}

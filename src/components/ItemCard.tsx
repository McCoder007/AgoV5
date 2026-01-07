'use client';

import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { Item } from '@/lib/types';
import { useLastLog } from '@/hooks/useData';
import { useDataContext } from '@/contexts/DataContext';
import { diffDaysDateOnly, getTodayDateString, formatDisplayDate, intervalToDays, calculateIntervalProgress, formatNextDue, formatIntervalUnit } from '@/lib/dateUtils';
import { getSwipeGradient } from '@/lib/colorUtils';
import { CategoryPill } from '@/components/CategoryPill';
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

// Trivial change to trigger HMR rebuild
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

    const dragInfo = useRef({
        startX: 0,
        startY: 0,
        startTime: 0,
        currentX: 0,
        hasCommittedToSwipe: false, // True once we've determined this is an intentional swipe
    });

    const containerRef = useRef<HTMLDivElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);

    // Handle highlight and scroll
    useEffect(() => {
        if (isHighlighted && containerRef.current) {
            // Small delay to ensure the list has finished re-sorting
            const timer = setTimeout(() => {
                containerRef.current?.scrollIntoView({
                    behavior: 'instant',
                    block: 'center'
                });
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
    }, [isCompleting, lastLog, reload, onDone]);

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
        const velocity = Math.abs(diff) / duration; // px/ms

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

    let daysSince: number | 'Never' = 'Never';
    let isToday = false;

    if (lastLog) {
        const diff = diffDaysDateOnly(getTodayDateString(), lastLog.date);
        daysSince = diff;
        isToday = diff === 0;
    }

    // Circle progress calculations
    const hasReminder = item.reminder?.enabled && item.reminder.interval > 0;
    const intervalDays = hasReminder
        ? intervalToDays(item.reminder!.interval, item.reminder!.intervalUnit)
        : 0;
    const progress = hasReminder && lastLog
        ? calculateIntervalProgress(lastLog.date, intervalDays)
        : 0;

    // Progress ring SVG calculations (80px circle, 35px radius, 8px stroke)
    const circumference = 2 * Math.PI * 35; // ~219.91
    const dashOffset = circumference * (1 - progress / 100);

    // Determine if overdue
    const isOverdue = hasReminder && item.reminder!.nextDue && progress >= 100;

    // Get ring color - category color or red if overdue
    const ringColor = isOverdue ? '#ef4444' : (category?.color || '#3B82F6');

    // Format for display: year format if >= 365 days
    const formatDaysSince = (days: number): { main: string; sub: string; isYearFormat: boolean } => {
        if (days < 365) {
            return { main: String(days), sub: days === 1 ? 'day' : 'days', isYearFormat: false };
        }
        const years = Math.floor(days / 365);
        const remainingDays = days % 365;
        return { main: `${years}y`, sub: `${remainingDays}d`, isYearFormat: true };
    };

    const daysDisplay = daysSince !== 'Never' ? formatDaysSince(daysSince) : null;

    const isCompact = density === 'compact';

    return (
        <div
            ref={containerRef}
            className={`relative transition-all duration-300 ease-out overflow-hidden`}
            style={{
                height: isCollapsed ? 0 : 'auto',
                opacity: isCollapsed ? 0 : 1,
                marginBottom: isCollapsed ? 0 : (isCompact ? '12px' : '16px'),
            }}
        >
            {/* Swipe Background Layer */}
            <div
                className={`absolute inset-0 rounded-3xl transition-opacity duration-200 flex items-center overflow-hidden ${offsetX < 0 ? 'justify-end px-6' : 'px-6'}`}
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
                    className={`group relative overflow-hidden rounded-3xl border px-4 py-4 cursor-grab active:cursor-grabbing bg-white dark:bg-[#111827] border-black/10 dark:border-white/12 shadow-sm dark:shadow-none ${isCompact ? 'px-3 py-3' : 'px-4 py-4'}`}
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
                    <div className="flex items-center gap-5 pointer-events-none">
                        {/* Left Content - Circle Progress */}
                        <div className="shrink-0">
                            <div className="relative" style={{ width: 80, height: 80 }}>
                                {/* SVG Circle */}
                                <svg width="80" height="80" className="absolute inset-0">
                                    {/* Base gray ring */}
                                    <circle
                                        cx="40"
                                        cy="40"
                                        r="35"
                                        fill="white"
                                        stroke="#e5e5e5"
                                        strokeWidth="8"
                                        className="dark:fill-[#111827] dark:stroke-[#3a3a3a]"
                                    />
                                    {/* Progress ring (only when reminder exists) */}
                                    {hasReminder && daysSince !== 'Never' && (
                                        <circle
                                            cx="40"
                                            cy="40"
                                            r="35"
                                            fill="none"
                                            stroke={ringColor}
                                            strokeWidth="8"
                                            strokeDasharray={circumference}
                                            strokeDashoffset={dashOffset}
                                            strokeLinecap="round"
                                            transform="rotate(-90 40 40)"
                                            style={{ transition: 'stroke-dashoffset 0.3s ease' }}
                                        />
                                    )}
                                </svg>
                                {/* Center text */}
                                <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                                    {daysSince === 'Never' ? (
                                        <div className="w-6 h-[2px] bg-gray-300 dark:bg-gray-600 rounded-full" />
                                    ) : daysDisplay?.isYearFormat ? (
                                        <>
                                            <span className="font-bold text-[26px] text-gray-900 dark:text-white leading-none tracking-tight">
                                                {daysDisplay.main}
                                            </span>
                                            <span className="font-semibold text-[14px] text-gray-500 dark:text-gray-400 mt-0.5 leading-none">
                                                {daysDisplay.sub}
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <span className="font-bold text-[28px] text-gray-900 dark:text-white leading-none">
                                                {daysDisplay?.main}
                                            </span>
                                            <span className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5 leading-none">
                                                {daysDisplay?.sub}
                                            </span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Right Content */}
                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                            <h3 className={`font-bold text-gray-900 dark:text-gray-100 truncate leading-tight ${isCompact ? 'text-xl' : 'text-2xl'}`}>
                                {item.title}
                            </h3>
                            <div className="flex flex-col gap-1 mt-2">
                                {/* Category pill + Due/Last done date */}
                                <div className="flex items-center gap-2">
                                    <CategoryPill categoryName={categoryName} customColor={category?.color} />
                                    {hasReminder && item.reminder!.nextDue ? (
                                        <span className="text-[13px] font-medium text-gray-500 dark:text-gray-400">
                                            Due {formatDisplayDate(item.reminder!.nextDue)}
                                        </span>
                                    ) : lastLog && (
                                        <span className="text-[13px] font-medium text-gray-400 dark:text-gray-500">
                                            Last done {formatDisplayDate(lastLog.date)}
                                        </span>
                                    )}
                                </div>
                                {/* Every X interval (only for reminder items) */}
                                {hasReminder && (
                                    <span className="text-[13px] text-gray-400 dark:text-gray-500">
                                        Every {item.reminder!.interval} {formatIntervalUnit(item.reminder!.interval, item.reminder!.intervalUnit)}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </Link>
        </div>
    );
}

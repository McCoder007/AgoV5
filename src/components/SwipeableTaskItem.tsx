'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { Item, Category } from '@/lib/types';
import { useDataContext } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { diffDaysDateOnly, getTodayDateString, formatDisplayDate, intervalToDays, formatIntervalUnit, getTaskStatus, getCardBgClass, getStatusPillClass, ItemColor } from '@/shared/utils/dateUtils';
import { getCategoryColors, getSquircleBackground, getSquircleIconColor } from '@/shared/utils/colorUtils';
import { Check, Undo2 } from 'lucide-react';
import { Icon } from '@iconify/react';
import Link from 'next/link';
import { logsRepo } from '@/lib/storage/logsRepo';
import { itemService } from '@/lib/storage/itemService';
import { formatDueDate, getFriendlyRelativeTime, getExactDate, formatIntervalLong, formatIntervalShort } from '@/shared/utils/dateUtils';
import { ListViewType } from './SegmentedControl';
import { CATEGORY_STYLES, CATEGORY_DEFAULT_ICONS } from '@/lib/categoryConstants';

interface SwipeableTaskItemProps {
    item: Item;
    onDone?: (actionType?: 'complete' | 'undo') => void;
    density: 'regular' | 'compact';
    isHighlighted?: boolean;
    listViewType?: ListViewType;
}

interface Particle {
    id: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
}

/**
 * Get squircle background color style for a category (supports custom colors)
 */
function getSquircleBackgroundStyle(category: Category | undefined, isDarkMode: boolean): { backgroundColor: string } {
    if (!category) {
        return { backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' };
    }

    return getSquircleBackground(category.name, category.color, isDarkMode);
}

/**
 * Get icon color style for a category (supports custom colors)
 */
function getIconColorStyle(category: Category | undefined, isDarkMode: boolean): { color: string } {
    if (!category) {
        return { color: isDarkMode ? '#9CA3AF' : '#4B5563' };
    }

    return getSquircleIconColor(category.name, category.color, isDarkMode);
}

/**
 * Get category text color - returns inline style object for custom color support
 */
function getCategoryTextColorStyle(category: Category | undefined, isDarkMode: boolean): { color: string } {
    if (!category) {
        return { color: isDarkMode ? '#9CA3AF' : '#374151' };
    }

    const colors = getCategoryColors(category.name, category.color, isDarkMode);
    return { color: colors.color };
}

/**
 * Get default icon for a category based on ID or name
 */
function getDefaultCategoryIcon(category: Category | undefined): string {
    if (!category) return 'ph:list-bullets-fill';

    const categoryId = category.id.toLowerCase();
    const categoryName = category.name.toLowerCase();

    return CATEGORY_DEFAULT_ICONS[categoryId] || CATEGORY_DEFAULT_ICONS[categoryName] || 'ph:list-bullets-fill';
}

/**
 * Get text-only status CSS class based on item color
 */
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

// Swipe threshold in pixels
const SWIPE_THRESHOLD = 80;

// Spring animation for rubber banding
const springTransition = {
    type: "spring" as const,
    stiffness: 400,
    damping: 25
};

export function SwipeableTaskItem({ item, onDone, density, isHighlighted, listViewType }: SwipeableTaskItemProps) {
    const { categories, allLogs, reloadLogsForItem } = useDataContext();
    const { isDarkMode } = useTheme();

    // Get last log from shared context
    const itemLogs = allLogs[item.id] || [];
    const lastLog = itemLogs[0];

    // Animation state
    const [isCompleting, setIsCompleting] = useState(false);
    const [isExiting, setIsExiting] = useState(false);
    const [isStampActive, setIsStampActive] = useState(false);
    const [particles, setParticles] = useState<Particle[]>([]);
    const [particlesActive, setParticlesActive] = useState(false);
    const [showHighlight, setShowHighlight] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const dragStartX = useRef(0);

    // Framer Motion values
    const x = useMotionValue(0);
    
    // Dynamic transforms based on drag position
    const completeBackgroundOpacity = useTransform(x, [0, 30, SWIPE_THRESHOLD], [0, 0.3, 1]);
    const undoBackgroundOpacity = useTransform(x, [-SWIPE_THRESHOLD, -30, 0], [1, 0.3, 0]);
    
    // Icon scale grows as user drags further
    const checkIconScale = useTransform(x, [0, SWIPE_THRESHOLD / 2, SWIPE_THRESHOLD], [0.5, 0.8, 1.2]);
    const undoIconScale = useTransform(x, [-SWIPE_THRESHOLD, -SWIPE_THRESHOLD / 2, 0], [1.2, 0.8, 0.5]);
    
    // Icon opacity
    const checkIconOpacity = useTransform(x, [0, 30, SWIPE_THRESHOLD], [0, 0.5, 1]);
    const undoIconOpacity = useTransform(x, [-SWIPE_THRESHOLD, -30, 0], [1, 0.5, 0]);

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
    const displayIcon = item.icon || category?.icon || getDefaultCategoryIcon(category);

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

    const intervalDays = hasReminder
        ? intervalToDays(item.reminder!.interval, item.reminder!.intervalUnit)
        : 0;

    const { status, statusText, color } = getTaskStatus(!!hasReminder, daysSince, nextDueStr, intervalDays);
    const cardBgClass = getCardBgClass(color);
    const statusPillClass = getStatusPillClass(color);

    const triggerCompletion = useCallback(async () => {
        if (isCompleting) return;
        setIsCompleting(true);

        if ('vibrate' in navigator) {
            navigator.vibrate(50);
        }

        setIsStampActive(true);
        setTimeout(() => setIsStampActive(false), 300);

        const particleColor = category?.color || '#3B82F6';
        const newParticles: Particle[] = Array.from({ length: 8 }).map((_, i) => ({
            id: Date.now() + i,
            x: 0,
            y: 0,
            vx: (Math.random() - 0.5) * 15,
            vy: (Math.random() - 0.5) * 15,
            color: particleColor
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

        // Animate card out then update data
        setTimeout(() => {
            setIsExiting(true);
            setTimeout(async () => {
                await itemService.completeItem(item.id);
                reloadLogsForItem(item.id);
                onDone?.('complete');
            }, 300);
        }, 300);
    }, [isCompleting, item.id, reloadLogsForItem, onDone, category?.color]);

    const triggerUndo = useCallback(async () => {
        if (!lastLog || isCompleting) return;
        setIsCompleting(true);

        if ('vibrate' in navigator) {
            navigator.vibrate(50);
        }

        setIsStampActive(true);
        setTimeout(() => setIsStampActive(false), 300);

        setTimeout(() => {
            setIsExiting(true);
            setTimeout(async () => {
                await logsRepo.delete(lastLog.id);
                await itemService.syncItemNextDue(item.id);
                reloadLogsForItem(item.id);
                onDone?.('undo');
                // Reset state after undo completes
                setIsExiting(false);
                setIsCompleting(false);
                x.set(0);
            }, 300);
        }, 300);
    }, [isCompleting, lastLog, reloadLogsForItem, onDone, item.id, x]);

    const handleDragStart = () => {
        setIsDragging(true);
        dragStartX.current = x.get();
    };

    const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
        setIsDragging(false);
        const currentX = x.get();
        const velocity = info.velocity.x;

        // Check if threshold met (either by distance or velocity)
        const thresholdMet = Math.abs(currentX) > SWIPE_THRESHOLD || 
            (Math.abs(velocity) > 500 && Math.abs(currentX) > 30);

        if (thresholdMet) {
            if (currentX > 0) {
                // Swipe right - Complete
                triggerCompletion();
            } else if (currentX < 0 && lastLog) {
                // Swipe left - Undo (only if there's a log to undo)
                triggerUndo();
            } else {
                // No log to undo, spring back
                x.set(0);
            }
        } else {
            // Spring back to center
            x.set(0);
        }
    };

    const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
        const currentX = Math.abs(x.get());
        if (currentX >= 5 || isDragging || isCompleting) {
            e.preventDefault();
            e.stopPropagation();
            return;
        }
        // Save scroll position before navigating
        if (typeof window !== 'undefined') {
            sessionStorage.setItem('ago-list-scroll-y', window.scrollY.toString());
        }
    };

    const isCompact = density === 'compact';

    const getCategoryPillColors = () => {
        const catColors = getCategoryColors(categoryName, category?.color, isDarkMode);
        return catColors;
    };

    const categoryColors = getCategoryPillColors();

    // Render views (same as ItemCard)
    const renderRecentView = () => {
        let statusDot = null;
        if (hasReminder) {
            if (color === 'red') {
                statusDot = (
                    <span
                        className="w-2 h-2 rounded-full bg-red-500 inline-block"
                        style={{ boxShadow: '0 0 6px rgba(239, 68, 68, 0.6)' }}
                    />
                );
            } else if (color === 'yellow') {
                statusDot = (
                    <span
                        className="w-2 h-2 rounded-full bg-amber-500 inline-block"
                        style={{ boxShadow: '0 0 6px rgba(245, 158, 11, 0.6)' }}
                    />
                );
            }
        }

        return (
            <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                    <div
                        className="w-12 h-12 rounded-lg flex items-center justify-center"
                        style={getSquircleBackgroundStyle(category, isDarkMode)}
                    >
                        <Icon
                            icon={displayIcon}
                            className="text-2xl"
                            style={getIconColorStyle(category, isDarkMode)}
                            aria-hidden="true"
                        />
                    </div>
                </div>

                <div className="flex flex-col flex-1 min-w-0 py-0.5">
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
        <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
                <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center"
                    style={getSquircleBackgroundStyle(category, isDarkMode)}
                >
                    <Icon
                        icon={displayIcon}
                        className="text-2xl"
                        style={getIconColorStyle(category, isDarkMode)}
                        aria-hidden="true"
                    />
                </div>
            </div>

            <div className="flex flex-col flex-1 min-w-0 py-0.5">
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
        <div className="flex items-center gap-3">
            <div className="flex-shrink-0">
                <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center"
                    style={getSquircleBackgroundStyle(category, isDarkMode)}
                >
                    <Icon
                        icon={displayIcon}
                        className="text-2xl"
                        style={getIconColorStyle(category, isDarkMode)}
                        aria-hidden="true"
                    />
                </div>
            </div>

            <div className="flex-1 min-w-0">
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

    return (
        <motion.div
            ref={containerRef}
            layout
            initial={{ height: 0, opacity: 0, scale: 0.95 }}
            animate={{ 
                height: isExiting ? 0 : 'auto', 
                opacity: isExiting ? 0 : 1, 
                scale: isExiting ? 0.95 : 1,
                marginBottom: isExiting ? 0 : (isCompact ? 6 : 12)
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
            data-category={categoryName.toLowerCase()}
            style={{
                zIndex: isDragging ? 50 : showHighlight ? 10 : 0,
            }}
        >
            {/* Swipe Background Layer - Complete (Green) */}
            <motion.div
                className="absolute inset-0 rounded-xl flex items-center px-6 overflow-hidden"
                style={{
                    opacity: completeBackgroundOpacity,
                    backgroundColor: isDarkMode ? '#059669' : '#10B981',
                }}
            >
                <motion.div
                    className="flex items-center gap-3"
                    style={{ scale: checkIconScale, opacity: checkIconOpacity }}
                >
                    <div
                        className={`flex items-center justify-center rounded-full bg-white/20 transition-transform duration-300 ${isStampActive && x.get() > 0 ? 'scale-[1.3]' : 'scale-100'}`}
                        style={{ width: 40, height: 40 }}
                    >
                        <Check size={24} className="text-white" />
                    </div>
                    <span className="text-white font-bold text-lg uppercase tracking-wider">
                        Complete
                    </span>
                </motion.div>

                {/* Particles for complete */}
                {particles.map(p => (
                    <div
                        key={p.id}
                        className="absolute rounded-full pointer-events-none"
                        style={{
                            width: 6,
                            height: 6,
                            backgroundColor: p.color,
                            left: 20,
                            top: '50%',
                            transform: particlesActive ? `translate(${p.vx * 4}px, ${p.vy * 4}px)` : 'translate(0, 0)',
                            transition: 'transform 0.8s cubic-bezier(0, 0, 0.2, 1), opacity 0.8s',
                            opacity: particlesActive ? 0 : 1,
                        }}
                    />
                ))}
            </motion.div>

            {/* Swipe Background Layer - Undo (Amber/Orange) */}
            <motion.div
                className="absolute inset-0 rounded-xl flex items-center justify-end px-6 overflow-hidden"
                style={{
                    opacity: undoBackgroundOpacity,
                    backgroundColor: isDarkMode ? '#D97706' : '#F59E0B',
                }}
            >
                <motion.div
                    className="flex items-center gap-3 flex-row-reverse"
                    style={{ scale: undoIconScale, opacity: undoIconOpacity }}
                >
                    <div
                        className={`flex items-center justify-center rounded-full bg-white/20 transition-transform duration-300 ${isStampActive && x.get() < 0 ? 'scale-[1.3]' : 'scale-100'}`}
                        style={{ width: 40, height: 40 }}
                    >
                        <Undo2 size={24} className="text-white" />
                    </div>
                    <span className="text-white font-bold text-lg uppercase tracking-wider">
                        Undo
                    </span>
                </motion.div>
            </motion.div>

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
                    onClick={handleLinkClick}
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
                            {isCompact ? renderCompactView() : (listViewType === 'recent' ? renderRecentView() : renderUpcomingView())}
                        </div>
                    </div>
                </Link>
            </motion.div>
        </motion.div>
    );
}

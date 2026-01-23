'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Item, Category } from '@/lib/types';
import { useDataContext } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { diffDaysDateOnly, getTodayDateString, formatDisplayDate, intervalToDays, formatIntervalUnit, getTaskStatus, getCardBgClass, getStatusPillClass, ItemColor } from '@/lib/dateUtils';
import { getCategoryColors } from '@/lib/colorUtils';
import { Check, Undo2 } from 'lucide-react';
import { Icon } from '@iconify/react';
import Link from 'next/link';
import { logsRepo } from '@/lib/storage/logsRepo';
import { itemService } from '@/lib/storage/itemService';
import { formatDueDate, getFriendlyRelativeTime, getExactDate, formatIntervalLong, formatIntervalShort } from '@/lib/dateUtils';
import { ListViewType } from './SegmentedControl';
import { CATEGORY_STYLES, CATEGORY_DEFAULT_ICONS } from '@/lib/categoryConstants';

interface ItemCardProps {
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

// Note: Status colors now handled via CSS classes (status-red, status-yellow, status-green, status-neutral)
// Card background tints handled via CSS classes (card-bg-red, card-bg-yellow, card-bg-green, card-bg-neutral)

// Category colors from spec
const CATEGORY_COLORS_SPEC: Record<string, { bg: string; text: string }> = {
    HOME: { bg: '#d1f4e0', text: '#0d7d4b' },
    HEALTH: { bg: '#dbeafe', text: '#1e40af' },
    PEOPLE: { bg: '#e9d5ff', text: '#6b21a8' },
    CAR: { bg: '#fce7f3', text: '#9f1239' }
};

const categoryColorsE = {
    health: { dark: '#10b981', light: '#059669' },
    car: { dark: '#3b82f6', light: '#2563eb' },
    home: { dark: '#8b5cf6', light: '#7c3aed' },
    personal: { dark: '#ec4899', light: '#db2777' },
    talk: { dark: '#f59e0b', light: '#d97706' }
} as const;

/**
 * Get squircle background color classes for a category
 */
function getSquircleBackground(category: Category | undefined): string {
    if (!category) return 'bg-gray-200 dark:bg-gray-500/20';

    const categoryId = category.id.toLowerCase();
    const categoryName = category.name.toLowerCase();
    const styles = CATEGORY_STYLES[categoryId] || CATEGORY_STYLES[categoryName];

    if (styles) {
        return `${styles.light.bg} ${styles.dark.bg}`;
    }

    return 'bg-gray-200 dark:bg-gray-500/20';
}

/**
 * Get icon color classes for a category
 */
function getIconColor(category: Category | undefined): string {
    if (!category) return 'text-gray-600 dark:text-gray-500';

    const categoryId = category.id.toLowerCase();
    const categoryName = category.name.toLowerCase();
    const styles = CATEGORY_STYLES[categoryId] || CATEGORY_STYLES[categoryName];

    if (styles) {
        return `${styles.light.icon} ${styles.dark.icon}`;
    }

    return 'text-gray-600 dark:text-gray-500';
}

/**
 * Get category text color classes
 */
function getCategoryTextColor(category: Category | undefined): string {
    if (!category) return 'text-gray-700 dark:text-gray-400';

    const categoryId = category.id.toLowerCase();
    const categoryName = category.name.toLowerCase();
    const styles = CATEGORY_STYLES[categoryId] || CATEGORY_STYLES[categoryName];

    if (styles) {
        return `${styles.light.text} ${styles.dark.text}`;
    }

    return 'text-gray-700 dark:text-gray-400';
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
 * Uses the same color system as status pills but without backgrounds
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

export function ItemCard({ item, onDone, density, isHighlighted, listViewType }: ItemCardProps) {
    // Use shared context instead of individual DB queries
    const { categories, allLogs, reloadLogsForItem } = useDataContext();
    const { isDarkMode } = useTheme();

    // Get last log from shared context (instant lookup, no DB call)
    const itemLogs = allLogs[item.id] || [];
    const lastLog = itemLogs[0];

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
        hasCommittedToSwipe: false,
    });

    const containerRef = useRef<HTMLDivElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);

    // Dark mode now comes from shared ThemeContext (single MutationObserver for entire app)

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

    // Icon resolution: item.icon > category.icon > default icon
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

    // Calculate interval in days for urgency calculation
    const intervalDays = hasReminder
        ? intervalToDays(item.reminder!.interval, item.reminder!.intervalUnit)
        : 0;

    // Get task status with color for visual styling
    const { status, statusText, color } = getTaskStatus(!!hasReminder, daysSince, nextDueStr, intervalDays);

    // Get CSS classes for card background and status pill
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
            setIsCollapsed(true);
            setTimeout(async () => {
                await logsRepo.delete(lastLog.id);
                await itemService.syncItemNextDue(item.id);
                reloadLogsForItem(item.id);
                onDone?.('undo');
                setIsCollapsed(false);
                setIsCompleting(false);
                setOffsetX(0);
            }, 300);
        }, 300);
    }, [isCompleting, lastLog, reloadLogsForItem, onDone, item.id]);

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

        setOffsetX(diffX);

        dragInfo.current.currentX = clientX;
    };

    const handleDragEnd = () => {
        if (!isDragging || isCompleting) return;

        const diff = dragInfo.current.currentX - dragInfo.current.startX;
        const duration = Date.now() - dragInfo.current.startTime;
        const velocity = Math.abs(diff) / duration;

        const thresholdMet = Math.abs(diff) > 120 || (velocity > 0.5 && Math.abs(diff) > 30);

        if (thresholdMet) {
            if (diff > 0) {
                triggerCompletion();
            } else if (diff < 0 && lastLog) {
                triggerUndo();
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
            return;
        }
        // Save scroll position before navigating
        if (typeof window !== 'undefined') {
            sessionStorage.setItem('ago-list-scroll-y', window.scrollY.toString());
        }
    };

    const isCompact = density === 'compact';

    // Get category pill colors
    const getCategoryPillColors = () => {
        const catColors = getCategoryColors(categoryName, category?.color, isDarkMode);
        return catColors;
    };

    const categoryColors = getCategoryPillColors();

    // Standard View (Regular density)
    const renderStandardView = () => (
        <div className="flex items-start gap-3">
            {/* Squircle Icon Container */}
            <div className="flex-shrink-0">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getSquircleBackground(category)}`}>
                    <Icon icon={displayIcon} className={`text-2xl ${getIconColor(category)}`} aria-hidden="true" />
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <div className="flex flex-col gap-1">
                    {/* Header Row: Title + Status Badge */}
                    <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white leading-tight line-clamp-2 flex-1">
                            {item.title}
                        </h3>

                        {/* Status Badge - refined styling */}
                        <span
                            className={`inline-block text-[13px] font-semibold px-2 py-0.5 rounded-[6px] whitespace-nowrap flex-shrink-0 ${statusPillClass}`}
                        >
                            {statusText}
                        </span>
                    </div>

                    {/* Category Tag - colored text only, like compact */}
                    <span
                        className={`inline-block text-[11px] font-bold uppercase tracking-[0.6px] ${getCategoryTextColor(category)}`}
                    >
                        {categoryName}
                    </span>

                    {/* Task Details Row (interval + due date side-by-side) */}
                    <div className="task-details mt-0.5">
                        <span className="task-interval">
                            {hasReminder
                                ? `Every ${item.reminder!.interval} ${formatIntervalUnit(item.reminder!.interval, item.reminder!.intervalUnit)}`
                                : (daysSince !== null ? `Last: ${formatDisplayDate(lastLog?.date || '')}` : 'No schedule')
                            }
                        </span>
                        {hasReminder && nextDueStr && (
                            <span className="task-due">
                                Due: {formatDisplayDate(nextDueStr)}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );

    const renderRecentView = () => {
        // Determine status dot color if applicable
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
                {/* Squircle Icon Container */}
                <div className="flex-shrink-0">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getSquircleBackground(category)}`}>
                        <Icon icon={displayIcon} className={`text-2xl ${getIconColor(category)}`} aria-hidden="true" />
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex flex-col">
                        {/* Line 1: Title + Primary Date Only */}
                        <div className="flex items-start justify-between gap-3 mb-2">
                            <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white leading-[1.2] flex-1 truncate">
                                {item.title}
                            </h3>
                            <div className="text-right flex-shrink-0">
                                <span className="text-[15px] font-medium text-gray-900 dark:text-white whitespace-nowrap">
                                    {daysSince !== null ? getFriendlyRelativeTime(daysSince) : 'Never'}
                                </span>
                            </div>
                        </div>

                        {/* Line 2: Category + Interval (left) | Date + Status Dot (right) */}
                        <div className="flex items-center justify-between gap-4">
                            {/* Left Metadata Group: Category + | + Icon + Interval */}
                            <div className="flex items-center gap-1.5">
                                <span
                                    className={`text-[13px] font-semibold uppercase tracking-[0.5px] ${getCategoryTextColor(category)}`}
                                >
                                    {categoryName}
                                </span>
                                {hasReminder && (
                                    <>
                                        <span className="text-gray-500 dark:text-gray-400 opacity-50">|</span>
                                        <div className="flex items-center gap-0.5 text-gray-500 dark:text-gray-400">
                                            <span className="text-[11px] inline-block">↻</span>
                                            <span className="text-[11px]">
                                                {(() => {
                                                    const unitMap: Record<string, string> = {
                                                        days: 'd',
                                                        weeks: 'w',
                                                        months: 'mo',
                                                        years: 'y'
                                                    };
                                                    return `${item.reminder!.interval}${unitMap[item.reminder!.intervalUnit] || item.reminder!.intervalUnit}`;
                                                })()}
                                            </span>
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Right Status Group: Date + Status Dot */}
                            {daysSince !== null && lastLog ? (
                                <div className="flex items-center gap-2">
                                    <span className="text-[13px] font-normal text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                        {getExactDate(lastLog.date)}
                                    </span>
                                    {statusDot}
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const renderUpcomingView = () => (
        <div className="flex items-start gap-3">
            {/* Squircle Icon Container */}
            <div className="flex-shrink-0">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getSquircleBackground(category)}`}>
                    <Icon icon={displayIcon} className={`text-2xl ${getIconColor(category)}`} aria-hidden="true" />
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <div className="flex flex-col">
                    {/* Line 1: Title + Status Text Only */}
                    <div className="flex items-start justify-between gap-3 mb-2">
                        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white leading-[1.2] flex-1 truncate">
                            {item.title}
                        </h3>
                        <div className="text-right flex-shrink-0">
                            <span className={`text-[15px] font-medium whitespace-nowrap ${getStatusTextClass(color)}`}>
                                {statusText}
                            </span>
                        </div>
                    </div>

                    {/* Line 2: Category + Recurrence (left) | Due Date (right) */}
                    <div className="flex items-center justify-between gap-4">
                        {/* Left Metadata Group: Category + Recurrence */}
                        <div className="flex items-center gap-1.5">
                            <span
                                className={`text-[13px] font-semibold uppercase tracking-[0.5px] ${getCategoryTextColor(category)}`}
                            >
                                {categoryName}
                            </span>
                            {hasReminder && (
                                <>
                                    <span className="text-gray-500 dark:text-gray-400 opacity-50">|</span>
                                    <div className="flex items-center gap-0.5 text-gray-500 dark:text-gray-400">
                                        <span className="text-[11px] inline-block">↻</span>
                                        <span className="text-[11px]">
                                            {(() => {
                                                const unitMap: Record<string, string> = {
                                                    days: 'd',
                                                    weeks: 'w',
                                                    months: 'mo',
                                                    years: 'y'
                                                };
                                                return `${item.reminder!.interval}${unitMap[item.reminder!.intervalUnit] || item.reminder!.intervalUnit}`;
                                            })()}
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Right Group: Due Date */}
                        {nextDueStr && (
                            <div className="flex items-center gap-2">
                                <span className="text-[13px] font-normal text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                    {getExactDate(nextDueStr)}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );

    const renderCompactView = () => (
        <div className="flex items-start gap-3">
            {/* Squircle Icon Container */}
            <div className="flex-shrink-0">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getSquircleBackground(category)}`}>
                    <Icon icon={displayIcon} className={`text-2xl ${getIconColor(category)}`} aria-hidden="true" />
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <div className="flex flex-col gap-1">
                    {/* Header Row: Task Title + Status Badge */}
                    <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[16px] font-medium text-gray-900 dark:text-white leading-tight flex-1 truncate">
                            {item.title}
                        </h3>
                        {/* Upper Right: Status Badge */}
                        <span
                            className={`text-[11px] font-medium whitespace-nowrap px-2 py-0.5 rounded-md flex-shrink-0 ${statusPillClass}`}
                        >
                            {statusText}
                        </span>
                    </div>

                    {/* Metadata Row: Category + Due Date */}
                    <div className="flex items-center gap-1.5 min-w-0 pr-1">
                        {/* Category Label */}
                        <span
                            className={`inline-block text-[10px] font-bold uppercase tracking-[0.6px] flex-shrink-0 ${getCategoryTextColor(category)}`}
                        >
                            {categoryName}
                        </span>

                        {/* Separator + Due Date (only if has reminder) */}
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
        <div
            ref={containerRef}
            className="relative transition-all duration-300 ease-out overflow-hidden"
            data-due-date={nextDueStr || 'none'}
            data-category={categoryName.toLowerCase()}
            style={{
                height: isCollapsed ? 0 : 'auto',
                opacity: isCollapsed ? 0 : 1,
                marginBottom: isCollapsed ? 0 : (isCompact ? '6px' : '12px'),
            }}
        >
            {/* Swipe Background Layer */}
            {/* Swipe background - also updated to 12px radius */}
            <div
                className={`absolute inset-0 rounded-xl transition-opacity duration-200 flex items-center overflow-hidden ${offsetX < 0 ? 'justify-end px-6' : 'px-6'}`}
                style={{
                    opacity: Math.abs(offsetX) > 30 || isCompleting ? 1 : 0,
                }}
            >
                {/* Background sub-layers for solid colors */}
                <div
                    className="absolute inset-0 bg-red-500 dark:bg-red-600"
                    style={{ opacity: offsetX < 0 ? 1 : 0 }}
                />
                <div
                    className="absolute inset-0 bg-emerald-500 dark:bg-emerald-600"
                    style={{
                        opacity: offsetX >= 0 ? 1 : 0,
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
                    className={`group relative overflow-hidden border cursor-grab active:cursor-grabbing bg-white dark:bg-[#1C1C1E] ${isCompact ? 'rounded-xl px-3.5 py-2.5' : 'rounded-xl px-3.5 py-3'}`}
                    style={{
                        borderColor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.1)',
                        transform: isCompleting
                            ? (offsetX < 0 ? 'translate3d(-110%, 0, 0)' : 'translate3d(110%, 0, 0)')
                            : `translate3d(${offsetX + (isHighlighted && !showHighlight ? -20 : 0)}px, 0, 0)`,
                        transitionProperty: 'transform, opacity, background-color, border-color',
                        transitionDuration: isDragging ? '0ms' : '400ms',
                        transitionTimingFunction: (!isDragging && !isCompleting) ? 'cubic-bezier(0.34, 1.56, 0.64, 1)' : 'cubic-bezier(0.4, 0, 0.2, 1)',
                        opacity: (isHighlighted && !showHighlight && !isDragging) ? 0 : 1,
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
                        {isCompact ? renderCompactView() : (listViewType === 'recent' ? renderRecentView() : renderUpcomingView())}
                    </div>
                </div>
            </Link >
        </div >
    );
}

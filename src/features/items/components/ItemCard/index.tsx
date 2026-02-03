'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { Item } from '@/lib/types';
import { useDataContext } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import {
    diffDaysDateOnly,
    getTodayDateString,
    intervalToDays,
    getTaskStatus,
} from '@/shared/utils/dateUtils';
import { CATEGORY_DEFAULT_ICONS } from '@/lib/categoryConstants';
import { ListViewType } from '@/shared/components/forms/SegmentedControl';

import { useSwipeGesture } from './useSwipeGesture';
import { useTaskCompletion } from './useTaskCompletion';
import { SwipeActions } from './components/SwipeActions';
import { VoiceNoteModal } from './components/VoiceNoteModal';
import { StandardView } from './views/StandardView';
import { RecentView } from './views/RecentView';
import { UpcomingView } from './views/UpcomingView';
import { CompactView } from './views/CompactView';

interface ItemCardProps {
    item: Item;
    onDone?: (actionType: 'done' | 'undo') => void;
    density: 'regular' | 'compact';
    isHighlighted?: boolean;
    /** True when this item was just completed and list re-sorted; card resets state without remount */
    justCompleted?: boolean;
    listViewType?: ListViewType;
}

/**
 * Get default icon for a category based on ID or name
 */
function getDefaultCategoryIcon(categoryId: string | undefined, categoryName: string | undefined): string {
    if (!categoryId && !categoryName) return 'ph:list-bullets-fill';

    const catId = categoryId?.toLowerCase() || '';
    const catName = categoryName?.toLowerCase() || '';

    return CATEGORY_DEFAULT_ICONS[catId] || CATEGORY_DEFAULT_ICONS[catName] || 'ph:list-bullets-fill';
}

/**
 * ItemCard component - displays a task item with swipe-to-reveal action buttons
 * Supports multiple view modes (standard, recent, upcoming) and density levels (regular, compact)
 */
export function ItemCard({ item, onDone, density, isHighlighted, justCompleted, listViewType }: ItemCardProps) {
    // Context
    const { categories, allLogs, reloadLogsForItem } = useDataContext();
    const { isDarkMode } = useTheme();

    // Get last log from shared context (instant lookup, no DB call)
    const itemLogs = allLogs[item.id] || [];
    const lastLog = itemLogs[0];

    // Highlight state
    const [showHighlight, setShowHighlight] = useState(false);
    // Voice note modal state
    const [isVoiceNoteOpen, setIsVoiceNoteOpen] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);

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

    // Category and icon resolution
    const category = categories.find((c) => c.id === item.categoryId);
    const categoryName = category?.name || 'Uncategorized';
    const displayIcon = item.icon || category?.icon || getDefaultCategoryIcon(category?.id, category?.name);

    // Calculate days since last done
    let daysSince: number | null = null;
    let isToday = false;

    if (lastLog) {
        const diff = diffDaysDateOnly(getTodayDateString(), lastLog.date);
        daysSince = diff;
        isToday = diff === 0;
    }

    // Reminder/recurring status
    const hasReminder = !!(item.reminder?.enabled && item.reminder.interval > 0);
    const nextDueStr = hasReminder && item.reminder?.nextDue ? item.reminder.nextDue : null;

    // Calculate interval in days for urgency calculation
    const intervalDays = hasReminder ? intervalToDays(item.reminder!.interval, item.reminder!.intervalUnit) : 0;

    // Get task status with color for visual styling
    const { status, statusText, color } = getTaskStatus(!!hasReminder, daysSince, nextDueStr, intervalDays);

    // Task completion hook
    const { isCompleting, isCollapsed, isStampActive, particles, particlesActive, triggerCompletion, triggerUndo, resetCompletionState } =
        useTaskCompletion({
            itemId: item.id,
            categoryColor: category?.color,
            lastLog,
            onDone,
            reloadLogsForItem,
        });

    // Swipe gesture hook (snap-to-detent)
    const { isDragging, offsetX, revealState, closeReveal, dragInfo, onMouseDown, onTouchStart, handleLinkClick } =
        useSwipeGesture({
            isCompleting,
            canSwipeLeft: !!lastLog,
        });

    // When list re-sorts after completion without remounting, reset card state so it displays normally
    useEffect(() => {
        if (justCompleted) {
            closeReveal();
            resetCompletionState();
        }
    }, [justCompleted, closeReveal, resetCompletionState]);

    // Action handlers
    const handleCompleteFromButton = useCallback(() => {
        closeReveal();
        triggerCompletion();
    }, [closeReveal, triggerCompletion]);

    const handleAddNote = useCallback(() => {
        closeReveal();
        setIsVoiceNoteOpen(true);
    }, [closeReveal]);

    const handleUndoFromButton = useCallback(() => {
        closeReveal();
        triggerUndo();
    }, [closeReveal, triggerUndo]);

    const handleSaveAndComplete = useCallback((noteText: string) => {
        setIsVoiceNoteOpen(false);
        triggerCompletion(noteText);
    }, [triggerCompletion]);

    const handleVoiceNoteClose = useCallback(() => {
        setIsVoiceNoteOpen(false);
    }, []);

    const isCompact = density === 'compact';

    // Shared view props
    const viewProps = {
        item,
        category,
        displayIcon,
        categoryName,
        isDarkMode,
        daysSince,
        lastLogDate: lastLog?.date,
        hasReminder,
        nextDueStr,
        statusText,
        color,
    };

    // Render appropriate view based on density and list view type
    const renderView = () => {
        if (isCompact) {
            return <CompactView {...viewProps} />;
        }
        if (listViewType === 'recent') {
            return <RecentView {...viewProps} />;
        }
        return <UpcomingView {...viewProps} />;
    };

    return (
        <div
            ref={containerRef}
            className="relative transition-all duration-300 ease-out overflow-hidden"
            data-due-date={nextDueStr || 'none'}
            data-category={categoryName.toLowerCase()}
            style={{
                height: isCollapsed ? 0 : 'auto',
                opacity: isCollapsed ? 0 : 1,
                marginBottom: isCollapsed ? 0 : isCompact ? '6px' : '12px',
            }}
        >
            {/* Swipe Action Buttons Layer */}
            <SwipeActions
                offsetX={offsetX}
                isCompleting={isCompleting}
                isStampActive={isStampActive}
                particles={particles}
                particlesActive={particlesActive}
                onComplete={handleCompleteFromButton}
                onAddNote={handleAddNote}
                onUndo={handleUndoFromButton}
            />

            {/* Task Card */}
            <Link href={`/items/${item.id}`} prefetch={true} className="block" onClick={handleLinkClick}>
                <div
                    ref={cardRef}
                    className={`group relative overflow-hidden border cursor-grab active:cursor-grabbing bg-white dark:bg-[#1C1C1E] ${
                        isCompact ? 'rounded-xl px-3.5 py-2.5' : 'rounded-xl px-3.5 py-3'
                    }`}
                    style={{
                        borderColor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.1)',
                        transform: isCompleting
                            ? offsetX < 0
                                ? 'translate3d(-110%, 0, 0)'
                                : 'translate3d(110%, 0, 0)'
                            : `translate3d(${offsetX + (isHighlighted && !showHighlight ? -20 : 0)}px, 0, 0)`,
                        transitionProperty: 'transform, opacity, background-color, border-color',
                        transitionDuration: isDragging ? '0ms' : '400ms',
                        transitionTimingFunction:
                            !isDragging && !isCompleting ? 'cubic-bezier(0.34, 1.56, 0.64, 1)' : 'cubic-bezier(0.4, 0, 0.2, 1)',
                        opacity: isHighlighted && !showHighlight && !isDragging ? 0 : 1,
                        zIndex: showHighlight ? 10 : 0,
                        touchAction: 'pan-y',
                        willChange: 'transform, opacity',
                        WebkitUserSelect: 'none',
                        userSelect: 'none',
                        WebkitBackfaceVisibility: 'hidden',
                        backfaceVisibility: 'hidden',
                        pointerEvents: 'auto',
                    }}
                    onMouseDown={onMouseDown}
                    onTouchStart={onTouchStart}
                >
                    <div className="pointer-events-none">{renderView()}</div>
                </div>
            </Link>

            {/* Voice Note Modal */}
            <VoiceNoteModal
                isOpen={isVoiceNoteOpen}
                itemTitle={item.title}
                category={category}
                displayIcon={displayIcon}
                isDarkMode={isDarkMode}
                onClose={handleVoiceNoteClose}
                onSaveAndComplete={handleSaveAndComplete}
            />
        </div>
    );
}

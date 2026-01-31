import { useState, useRef, useCallback } from 'react';
import { useTransform, PanInfo, MotionValue } from 'framer-motion';
import { SWIPE_THRESHOLD } from '../types';

interface UseSwipeGestureOptions {
    x: MotionValue<number>;
    onSwipeRight: () => void;
    onSwipeLeft: () => void;
    canSwipeLeft: boolean;
}

export function useSwipeGesture({ x, onSwipeRight, onSwipeLeft, canSwipeLeft }: UseSwipeGestureOptions) {
    const [isDragging, setIsDragging] = useState(false);
    const dragStartX = useRef(0);

    // Dynamic transforms based on drag position
    const completeBackgroundOpacity = useTransform(x, [0, 30, SWIPE_THRESHOLD], [0, 0.3, 1]);
    const undoBackgroundOpacity = useTransform(x, [-SWIPE_THRESHOLD, -30, 0], [1, 0.3, 0]);

    // Icon scale grows as user drags further
    const checkIconScale = useTransform(x, [0, SWIPE_THRESHOLD / 2, SWIPE_THRESHOLD], [0.5, 0.8, 1.2]);
    const undoIconScale = useTransform(x, [-SWIPE_THRESHOLD, -SWIPE_THRESHOLD / 2, 0], [1.2, 0.8, 0.5]);

    // Icon opacity
    const checkIconOpacity = useTransform(x, [0, 30, SWIPE_THRESHOLD], [0, 0.5, 1]);
    const undoIconOpacity = useTransform(x, [-SWIPE_THRESHOLD, -30, 0], [1, 0.5, 0]);

    const handleDragStart = useCallback(() => {
        setIsDragging(true);
        dragStartX.current = x.get();
    }, [x]);

    const handleDragEnd = useCallback((_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
        setIsDragging(false);
        const currentX = x.get();
        const velocity = info.velocity.x;

        // Check if threshold met (either by distance or velocity)
        const thresholdMet = Math.abs(currentX) > SWIPE_THRESHOLD ||
            (Math.abs(velocity) > 500 && Math.abs(currentX) > 30);

        if (thresholdMet) {
            if (currentX > 0) {
                // Swipe right - Complete
                onSwipeRight();
            } else if (currentX < 0 && canSwipeLeft) {
                // Swipe left - Undo (only if there's a log to undo)
                onSwipeLeft();
            } else {
                // No log to undo, spring back
                x.set(0);
            }
        } else {
            // Spring back to center
            x.set(0);
        }
    }, [x, onSwipeRight, onSwipeLeft, canSwipeLeft]);

    const handleLinkClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>) => {
        const currentX = Math.abs(x.get());
        if (currentX >= 5 || isDragging) {
            e.preventDefault();
            e.stopPropagation();
            return;
        }
        // Save scroll position before navigating
        if (typeof window !== 'undefined') {
            sessionStorage.setItem('ago-list-scroll-y', window.scrollY.toString());
        }
    }, [x, isDragging]);

    return {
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
    };
}

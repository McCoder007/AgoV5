import { useState, useRef, useEffect, useCallback } from 'react';

interface SwipeGestureConfig {
    isCompleting: boolean;
    onSwipeRight: () => void;
    onSwipeLeft: () => void;
    canSwipeLeft: boolean;
}

interface SwipeGestureReturn {
    isDragging: boolean;
    offsetX: number;
    dragInfo: React.MutableRefObject<{
        startX: number;
        startY: number;
        startTime: number;
        currentX: number;
        hasCommittedToSwipe: boolean;
    }>;
    onMouseDown: (e: React.MouseEvent) => void;
    onTouchStart: (e: React.TouchEvent) => void;
    handleLinkClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

/**
 * Custom hook for handling swipe gestures on task cards
 * Supports both mouse and touch events with velocity-based threshold detection
 */
export function useSwipeGesture({
    isCompleting,
    onSwipeRight,
    onSwipeLeft,
    canSwipeLeft,
}: SwipeGestureConfig): SwipeGestureReturn {
    const [isDragging, setIsDragging] = useState(false);
    const [offsetX, setOffsetX] = useState(0);

    const dragInfo = useRef({
        startX: 0,
        startY: 0,
        startTime: 0,
        currentX: 0,
        hasCommittedToSwipe: false,
    });

    const handleDragStart = useCallback((clientX: number, clientY: number) => {
        if (isCompleting) return;
        dragInfo.current = {
            startX: clientX,
            startY: clientY,
            startTime: Date.now(),
            currentX: clientX,
            hasCommittedToSwipe: false,
        };
        setIsDragging(true);
    }, [isCompleting]);

    const handleDragMove = useCallback((clientX: number, clientY: number) => {
        if (!isDragging || isCompleting) return;

        const diffX = clientX - dragInfo.current.startX;
        const diffY = clientY - dragInfo.current.startY;

        if (!dragInfo.current.hasCommittedToSwipe) {
            const absDiffX = Math.abs(diffX);
            const absDiffY = Math.abs(diffY);

            // Commit to horizontal swipe if horizontal movement is dominant
            if (absDiffX >= 12 && absDiffX > absDiffY * 1.5) {
                dragInfo.current.hasCommittedToSwipe = true;
            } else if (absDiffY > 10) {
                // Cancel if vertical scroll is detected
                setIsDragging(false);
                setOffsetX(0);
                return;
            } else {
                return;
            }
        }

        setOffsetX(diffX);
        dragInfo.current.currentX = clientX;
    }, [isDragging, isCompleting]);

    const handleDragEnd = useCallback(() => {
        if (!isDragging || isCompleting) return;

        const diff = dragInfo.current.currentX - dragInfo.current.startX;
        const duration = Date.now() - dragInfo.current.startTime;
        const velocity = Math.abs(diff) / duration;

        // Threshold: Either 120px distance OR fast swipe (>0.5px/ms) with 30px minimum
        const thresholdMet = Math.abs(diff) > 120 || (velocity > 0.5 && Math.abs(diff) > 30);

        if (thresholdMet) {
            if (diff > 0) {
                onSwipeRight();
            } else if (diff < 0 && canSwipeLeft) {
                onSwipeLeft();
            } else {
                setOffsetX(0);
            }
        } else {
            setOffsetX(0);
        }

        setIsDragging(false);
    }, [isDragging, isCompleting, onSwipeRight, onSwipeLeft, canSwipeLeft]);

    const onMouseDown = useCallback((e: React.MouseEvent) => {
        handleDragStart(e.clientX, e.clientY);
    }, [handleDragStart]);

    const onTouchStart = useCallback((e: React.TouchEvent) => {
        handleDragStart(e.touches[0].clientX, e.touches[0].clientY);
    }, [handleDragStart]);

    // Attach global event listeners when dragging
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
    }, [isDragging, handleDragMove, handleDragEnd]);

    // Prevent navigation when dragging
    const handleLinkClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>) => {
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
    }, [isDragging, isCompleting]);

    return {
        isDragging,
        offsetX,
        dragInfo,
        onMouseDown,
        onTouchStart,
        handleLinkClick,
    };
}

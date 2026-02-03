import { useState, useRef, useEffect, useCallback } from 'react';

export type RevealState = 'closed' | 'open-right' | 'open-left';

interface SwipeGestureConfig {
    isCompleting: boolean;
    canSwipeLeft: boolean;
    rightRevealWidth?: number;
    leftRevealWidth?: number;
}

interface SwipeGestureReturn {
    isDragging: boolean;
    offsetX: number;
    revealState: RevealState;
    closeReveal: () => void;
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

const SNAP_DURATION = 300;

/**
 * Custom hook for handling swipe gestures on task cards
 * Snaps to detent positions to reveal action buttons
 */
export function useSwipeGesture({
    isCompleting,
    canSwipeLeft,
    rightRevealWidth = 160,
    leftRevealWidth = 80,
}: SwipeGestureConfig): SwipeGestureReturn {
    const [isDragging, setIsDragging] = useState(false);
    const [offsetX, setOffsetX] = useState(0);
    const [revealState, setRevealState] = useState<RevealState>('closed');

    const dragInfo = useRef({
        startX: 0,
        startY: 0,
        startTime: 0,
        currentX: 0,
        hasCommittedToSwipe: false,
    });

    // Track the offset at drag start (for dragging from an already-open state)
    const startOffsetRef = useRef(0);

    const closeReveal = useCallback(() => {
        setRevealState('closed');
        setOffsetX(0);
    }, []);

    const handleDragStart = useCallback((clientX: number, clientY: number) => {
        if (isCompleting) return;
        dragInfo.current = {
            startX: clientX,
            startY: clientY,
            startTime: Date.now(),
            currentX: clientX,
            hasCommittedToSwipe: false,
        };
        // Remember where we started so dragging from open state works
        startOffsetRef.current = offsetX;
        setIsDragging(true);
    }, [isCompleting, offsetX]);

    const handleDragMove = useCallback((clientX: number, clientY: number) => {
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
                // Snap back to current detent
                if (revealState === 'open-right') setOffsetX(rightRevealWidth);
                else if (revealState === 'open-left') setOffsetX(-leftRevealWidth);
                else setOffsetX(0);
                return;
            } else {
                return;
            }
        }

        let raw = startOffsetRef.current + diffX;

        // Clamp: rubber-band beyond reveal width (1.2x max)
        const maxRight = rightRevealWidth * 1.2;
        const maxLeft = canSwipeLeft ? leftRevealWidth * 1.2 : 0;

        if (raw > maxRight) {
            const over = raw - maxRight;
            raw = maxRight + over * 0.2;
        } else if (raw < -maxLeft) {
            const over = -raw - maxLeft;
            raw = -(maxLeft + over * 0.2);
        }

        // Don't allow left swipe if canSwipeLeft is false
        if (!canSwipeLeft && raw < 0) raw = 0;

        setOffsetX(raw);
        dragInfo.current.currentX = clientX;
    }, [isDragging, isCompleting, revealState, rightRevealWidth, leftRevealWidth, canSwipeLeft]);

    const handleDragEnd = useCallback(() => {
        if (!isDragging || isCompleting) return;

        const diff = dragInfo.current.currentX - dragInfo.current.startX;
        const duration = Date.now() - dragInfo.current.startTime;
        const velocity = diff / Math.max(duration, 1); // px/ms, signed

        const currentOffset = startOffsetRef.current + diff;
        const startedFromOpenRight = startOffsetRef.current > 0;
        const startedFromOpenLeft = startOffsetRef.current < 0;

        // Determine snap target based on position + velocity
        let snapTo = 0;
        let newState: RevealState = 'closed';

        // Cancel from open-right: swiped left into close zone → snap closed (do not open left)
        if (startedFromOpenRight) {
            const inCloseZone = currentOffset <= rightRevealWidth * 0.4;
            if (inCloseZone) {
                snapTo = 0;
                newState = 'closed';
            } else {
                snapTo = rightRevealWidth;
                newState = 'open-right';
            }
        }
        // Cancel from open-left: swiped right into close zone → snap closed (do not open right)
        else if (startedFromOpenLeft) {
            const inCloseZone = currentOffset >= -leftRevealWidth * 0.4;
            if (inCloseZone) {
                snapTo = 0;
                newState = 'closed';
            } else {
                snapTo = -leftRevealWidth;
                newState = 'open-left';
            }
        }
        // Started from closed: existing open-right / open-left logic
        else if (currentOffset > 0) {
            const shouldOpen = currentOffset > rightRevealWidth * 0.4 || velocity > 0.3;
            if (shouldOpen) {
                snapTo = rightRevealWidth;
                newState = 'open-right';
            }
        } else if (currentOffset < 0 && canSwipeLeft) {
            const shouldOpen = -currentOffset > leftRevealWidth * 0.4 || velocity < -0.3;
            if (shouldOpen) {
                snapTo = -leftRevealWidth;
                newState = 'open-left';
            }
        }

        setOffsetX(snapTo);
        setRevealState(newState);
        setIsDragging(false);
    }, [isDragging, isCompleting, rightRevealWidth, leftRevealWidth, canSwipeLeft]);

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

    // Prevent navigation when dragging or when reveal is open
    const handleLinkClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>) => {
        if (revealState !== 'closed') {
            e.preventDefault();
            e.stopPropagation();
            closeReveal();
            return;
        }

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
    }, [isDragging, isCompleting, revealState, closeReveal]);

    return {
        isDragging,
        offsetX,
        revealState,
        closeReveal,
        dragInfo,
        onMouseDown,
        onTouchStart,
        handleLinkClick,
    };
}

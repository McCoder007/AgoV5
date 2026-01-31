import { Item } from '@/lib/types';
import { ListViewType } from '@/shared/components/forms/SegmentedControl';

export interface SwipeableTaskItemProps {
    item: Item;
    onDone?: (actionType?: 'complete' | 'undo') => void;
    density: 'regular' | 'compact';
    isHighlighted?: boolean;
    listViewType?: ListViewType;
}

export interface Particle {
    id: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
}

// Swipe threshold in pixels
export const SWIPE_THRESHOLD = 80;

// Spring animation for rubber banding
export const springTransition = {
    type: "spring" as const,
    stiffness: 400,
    damping: 25
};

import { useState, useCallback } from 'react';
import { logsRepo } from '@/lib/storage/logsRepo';
import { itemService } from '@/lib/storage/itemService';
import { LogEntry } from '@/lib/types';

interface Particle {
    id: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
}

interface TaskCompletionConfig {
    itemId: string;
    categoryColor?: string;
    lastLog: LogEntry | undefined;
    onDone?: (actionType: 'done' | 'undo') => void;
    reloadLogsForItem: (itemId: string) => void;
}

interface TaskCompletionReturn {
    isCompleting: boolean;
    isCollapsed: boolean;
    isStampActive: boolean;
    particles: Particle[];
    particlesActive: boolean;
    triggerCompletion: (note?: string) => Promise<void>;
    triggerUndo: () => Promise<void>;
    /** Reset completion/collapse state (e.g. when card is "just completed" and list re-sorted without remount) */
    resetCompletionState: () => void;
}

/**
 * Custom hook for handling task completion and undo actions
 * Manages animations, vibrations, and database updates
 */
export function useTaskCompletion({
    itemId,
    categoryColor,
    lastLog,
    onDone,
    reloadLogsForItem,
}: TaskCompletionConfig): TaskCompletionReturn {
    const [isCompleting, setIsCompleting] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isStampActive, setIsStampActive] = useState(false);
    const [particles, setParticles] = useState<Particle[]>([]);
    const [particlesActive, setParticlesActive] = useState(false);

    const triggerCompletion = useCallback(async (note?: string) => {
        if (isCompleting) return;
        setIsCompleting(true);

        // Haptic feedback
        if ('vibrate' in navigator) {
            navigator.vibrate(50);
        }

        // Stamp animation
        setIsStampActive(true);
        setTimeout(() => setIsStampActive(false), 300);

        // Create particle burst effect
        const color = categoryColor || '#3B82F6';
        const newParticles: Particle[] = Array.from({ length: 8 }).map((_, i) => ({
            id: Date.now() + i,
            x: 0,
            y: 0,
            vx: (Math.random() - 0.5) * 15,
            vy: (Math.random() - 0.5) * 15,
            color,
        }));
        setParticles(newParticles);
        setParticlesActive(false);

        // Trigger particle animation
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                setParticlesActive(true);
            });
        });

        // Clean up particles
        setTimeout(() => {
            setParticles([]);
            setParticlesActive(false);
        }, 800);

        // Collapse card and complete item
        setTimeout(() => {
            setIsCollapsed(true);
            setTimeout(async () => {
                await itemService.completeItem(itemId, note);
                reloadLogsForItem(itemId);
                onDone?.('done');
            }, 300);
        }, 300);
    }, [isCompleting, itemId, categoryColor, reloadLogsForItem, onDone]);

    const triggerUndo = useCallback(async () => {
        if (!lastLog || isCompleting) return;
        setIsCompleting(true);

        // Haptic feedback
        if ('vibrate' in navigator) {
            navigator.vibrate(50);
        }

        // Stamp animation
        setIsStampActive(true);
        setTimeout(() => setIsStampActive(false), 300);

        // Collapse card and undo last completion
        setTimeout(() => {
            setIsCollapsed(true);
            setTimeout(async () => {
                await logsRepo.delete(lastLog.id);
                await itemService.syncItemNextDue(itemId);
                reloadLogsForItem(itemId);
                onDone?.('undo');
                setIsCollapsed(false);
                setIsCompleting(false);
            }, 300);
        }, 300);
    }, [isCompleting, lastLog, itemId, reloadLogsForItem, onDone]);

    const resetCompletionState = useCallback(() => {
        setIsCompleting(false);
        setIsCollapsed(false);
        setIsStampActive(false);
        setParticles([]);
        setParticlesActive(false);
    }, []);

    return {
        isCompleting,
        isCollapsed,
        isStampActive,
        particles,
        particlesActive,
        triggerCompletion,
        triggerUndo,
        resetCompletionState,
    };
}

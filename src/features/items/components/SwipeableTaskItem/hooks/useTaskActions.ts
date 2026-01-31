import { useState, useCallback } from 'react';
import { MotionValue } from 'framer-motion';
import { LogEntry } from '@/lib/types';
import { itemService } from '@/lib/storage/itemService';
import { logsRepo } from '@/lib/storage/logsRepo';
import { Particle } from '../types';

interface UseTaskActionsOptions {
    itemId: string;
    lastLog: LogEntry | undefined;
    categoryColor: string | undefined;
    x: MotionValue<number>;
    reloadLogsForItem: (itemId: string) => void;
    onDone?: (actionType?: 'complete' | 'undo') => void;
}

export function useTaskActions({
    itemId,
    lastLog,
    categoryColor,
    x,
    reloadLogsForItem,
    onDone
}: UseTaskActionsOptions) {
    const [isCompleting, setIsCompleting] = useState(false);
    const [isExiting, setIsExiting] = useState(false);
    const [isStampActive, setIsStampActive] = useState(false);
    const [particles, setParticles] = useState<Particle[]>([]);
    const [particlesActive, setParticlesActive] = useState(false);

    const triggerCompletion = useCallback(async () => {
        if (isCompleting) return;
        setIsCompleting(true);

        if ('vibrate' in navigator) {
            navigator.vibrate(50);
        }

        setIsStampActive(true);
        setTimeout(() => setIsStampActive(false), 300);

        const particleColor = categoryColor || '#3B82F6';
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
                await itemService.completeItem(itemId);
                reloadLogsForItem(itemId);
                onDone?.('complete');
            }, 300);
        }, 300);
    }, [isCompleting, itemId, categoryColor, reloadLogsForItem, onDone]);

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
                await itemService.syncItemNextDue(itemId);
                reloadLogsForItem(itemId);
                onDone?.('undo');
                // Reset state after undo completes
                setIsExiting(false);
                setIsCompleting(false);
                x.set(0);
            }, 300);
        }, 300);
    }, [isCompleting, lastLog, itemId, x, reloadLogsForItem, onDone]);

    return {
        isCompleting,
        isExiting,
        isStampActive,
        particles,
        particlesActive,
        triggerCompletion,
        triggerUndo,
    };
}

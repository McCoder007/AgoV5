'use client';

import React from 'react';
import { Check, Undo2 } from 'lucide-react';

interface Particle {
    id: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
}

interface SwipeBackgroundProps {
    offsetX: number;
    isCompleting: boolean;
    isStampActive: boolean;
    particles: Particle[];
    particlesActive: boolean;
}

/**
 * Background layer that appears during swipe gestures
 * Shows "Complete" (swipe right) or "Undo" (swipe left) with animations
 */
export function SwipeBackground({
    offsetX,
    isCompleting,
    isStampActive,
    particles,
    particlesActive,
}: SwipeBackgroundProps) {
    return (
        <div
            className={`absolute inset-0 rounded-xl transition-opacity duration-200 flex items-center overflow-hidden ${
                offsetX < 0 ? 'justify-end px-6' : 'px-6'
            }`}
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
                    className={`flex items-center justify-center rounded-full bg-white/20 transition-transform duration-300 ${
                        isStampActive ? 'scale-[1.3]' : 'scale-100'
                    }`}
                    style={{ width: 40, height: 40 }}
                >
                    {offsetX < 0 ? <Undo2 size={24} className="text-white" /> : <Check size={24} className="text-white" />}
                </div>
                <span className="text-white font-bold text-lg uppercase tracking-wider">
                    {offsetX < 0 ? 'Undo' : 'Complete'}
                </span>

                {/* Particles (only for complete) */}
                {offsetX >= 0 &&
                    particles.map((p) => (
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
    );
}

'use client';

import React from 'react';
import { Check, Mic, Undo2 } from 'lucide-react';

interface Particle {
    id: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
}

interface SwipeActionsProps {
    offsetX: number;
    isCompleting: boolean;
    isStampActive: boolean;
    particles: Particle[];
    particlesActive: boolean;
    onComplete: () => void;
    onAddNote: () => void;
    onUndo: () => void;
}

/**
 * Action buttons revealed behind the card during swipe gestures.
 * Right swipe: Complete + Add Note buttons. Left swipe: Undo button.
 */
export function SwipeActions({
    offsetX,
    isCompleting,
    isStampActive,
    particles,
    particlesActive,
    onComplete,
    onAddNote,
    onUndo,
}: SwipeActionsProps) {
    const showRight = offsetX > 0 || isCompleting;
    const showLeft = offsetX < 0;

    return (
        <div
            className="absolute inset-0 rounded-xl overflow-hidden"
            style={{
                opacity: Math.abs(offsetX) > 10 || isCompleting ? 1 : 0,
            }}
        >
            {/* Right reveal: Complete + Add Note */}
            {showRight && (
                <div className="absolute inset-y-0 left-0 flex" style={{ width: 160 }}>
                    <button
                        type="button"
                        onClick={onComplete}
                        className="relative flex flex-col items-center justify-center gap-1"
                        style={{
                            width: 80,
                            backgroundColor: '#34c759',
                        }}
                    >
                        <div
                            className={`flex items-center justify-center rounded-full bg-white/20 transition-transform duration-300 ${
                                isStampActive ? 'scale-[1.3]' : 'scale-100'
                            }`}
                            style={{ width: 36, height: 36 }}
                        >
                            <Check size={20} className="text-white" />
                        </div>
                        <span className="text-white text-[13px] font-semibold">Complete</span>

                        {/* Particles */}
                        {particles.map((p) => (
                            <div
                                key={p.id}
                                className="absolute rounded-full pointer-events-none"
                                style={{
                                    width: 6,
                                    height: 6,
                                    backgroundColor: p.color,
                                    left: 40,
                                    top: '50%',
                                    transform: particlesActive ? `translate(${p.vx * 4}px, ${p.vy * 4}px)` : 'translate(0, 0)',
                                    transition: 'transform 0.8s cubic-bezier(0, 0, 0.2, 1), opacity 0.8s',
                                    opacity: particlesActive ? 0 : 1,
                                }}
                            />
                        ))}
                    </button>

                    <button
                        type="button"
                        onClick={onAddNote}
                        className="flex flex-col items-center justify-center gap-1"
                        style={{
                            width: 80,
                            backgroundColor: '#007aff',
                        }}
                    >
                        <div
                            className="flex items-center justify-center rounded-full bg-white/20"
                            style={{ width: 36, height: 36 }}
                        >
                            <Mic size={20} className="text-white" />
                        </div>
                        <span className="text-white text-[13px] font-semibold">Add Note</span>
                    </button>
                </div>
            )}

            {/* Left reveal: Undo */}
            {showLeft && (
                <div className="absolute inset-y-0 right-0 flex justify-end" style={{ width: 80 }}>
                    <button
                        type="button"
                        onClick={onUndo}
                        className="flex flex-col items-center justify-center gap-1 w-full"
                        style={{
                            backgroundColor: '#ff3b30',
                        }}
                    >
                        <div
                            className={`flex items-center justify-center rounded-full bg-white/20 transition-transform duration-300 ${
                                isStampActive ? 'scale-[1.3]' : 'scale-100'
                            }`}
                            style={{ width: 36, height: 36 }}
                        >
                            <Undo2 size={20} className="text-white" />
                        </div>
                        <span className="text-white text-[13px] font-semibold">Undo</span>
                    </button>
                </div>
            )}
        </div>
    );
}

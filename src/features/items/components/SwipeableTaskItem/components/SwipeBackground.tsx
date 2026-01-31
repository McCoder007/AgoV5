import { motion, MotionValue } from 'framer-motion';
import { Check, Undo2 } from 'lucide-react';
import { Particle } from '../types';

interface SwipeBackgroundProps {
    isDarkMode: boolean;
    completeBackgroundOpacity: MotionValue<number>;
    undoBackgroundOpacity: MotionValue<number>;
    checkIconScale: MotionValue<number>;
    undoIconScale: MotionValue<number>;
    checkIconOpacity: MotionValue<number>;
    undoIconOpacity: MotionValue<number>;
    isStampActive: boolean;
    x: MotionValue<number>;
    particles: Particle[];
    particlesActive: boolean;
}

export function SwipeBackground({
    isDarkMode,
    completeBackgroundOpacity,
    undoBackgroundOpacity,
    checkIconScale,
    undoIconScale,
    checkIconOpacity,
    undoIconOpacity,
    isStampActive,
    x,
    particles,
    particlesActive,
}: SwipeBackgroundProps) {
    return (
        <>
            {/* Swipe Background Layer - Complete (Green) */}
            <motion.div
                className="absolute inset-0 rounded-xl flex items-center px-6 overflow-hidden"
                style={{
                    opacity: completeBackgroundOpacity,
                    backgroundColor: isDarkMode ? '#059669' : '#10B981',
                }}
            >
                <motion.div
                    className="flex items-center gap-3"
                    style={{ scale: checkIconScale, opacity: checkIconOpacity }}
                >
                    <div
                        className={`flex items-center justify-center rounded-full bg-white/20 transition-transform duration-300 ${isStampActive && x.get() > 0 ? 'scale-[1.3]' : 'scale-100'}`}
                        style={{ width: 40, height: 40 }}
                    >
                        <Check size={24} className="text-white" />
                    </div>
                    <span className="text-white font-bold text-lg uppercase tracking-wider">
                        Complete
                    </span>
                </motion.div>

                {/* Particles for complete */}
                {particles.map(p => (
                    <div
                        key={p.id}
                        className="absolute rounded-full pointer-events-none"
                        style={{
                            width: 6,
                            height: 6,
                            backgroundColor: p.color,
                            left: 20,
                            top: '50%',
                            transform: particlesActive ? `translate(${p.vx * 4}px, ${p.vy * 4}px)` : 'translate(0, 0)',
                            transition: 'transform 0.8s cubic-bezier(0, 0, 0.2, 1), opacity 0.8s',
                            opacity: particlesActive ? 0 : 1,
                        }}
                    />
                ))}
            </motion.div>

            {/* Swipe Background Layer - Undo (Amber/Orange) */}
            <motion.div
                className="absolute inset-0 rounded-xl flex items-center justify-end px-6 overflow-hidden"
                style={{
                    opacity: undoBackgroundOpacity,
                    backgroundColor: isDarkMode ? '#D97706' : '#F59E0B',
                }}
            >
                <motion.div
                    className="flex items-center gap-3 flex-row-reverse"
                    style={{ scale: undoIconScale, opacity: undoIconOpacity }}
                >
                    <div
                        className={`flex items-center justify-center rounded-full bg-white/20 transition-transform duration-300 ${isStampActive && x.get() < 0 ? 'scale-[1.3]' : 'scale-100'}`}
                        style={{ width: 40, height: 40 }}
                    >
                        <Undo2 size={24} className="text-white" />
                    </div>
                    <span className="text-white font-bold text-lg uppercase tracking-wider">
                        Undo
                    </span>
                </motion.div>
            </motion.div>
        </>
    );
}

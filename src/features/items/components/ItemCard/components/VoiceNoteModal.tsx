'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import clsx from 'clsx';
import { Square } from 'lucide-react';
import { useVoiceRecorder, MAX_DURATION_SECONDS } from '@/hooks/useVoiceRecorder';
import { Category } from '@/lib/types';
import { CategorySquircle } from '@/shared/components/ui/CategorySquircle';
import { getCategoryColors } from '@/shared/utils/colorUtils';

interface VoiceNoteModalProps {
    isOpen: boolean;
    itemTitle: string;
    category?: Category;
    displayIcon: string;
    isDarkMode: boolean;
    onClose: () => void;
    onSaveAndComplete: (noteText: string) => void;
}

type ModalPhase = 'recording' | 'processing' | 'review' | 'error';

const PROCESSING_MESSAGES = [
    'Transcribing your note…',
    'Summarizing key points…',
    'Almost done…',
];

function formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
}

export function VoiceNoteModal({ isOpen, itemTitle, category, displayIcon, isDarkMode, onClose, onSaveAndComplete }: VoiceNoteModalProps) {
    const [isAnimating, setIsAnimating] = useState(false);
    const [shouldRender, setShouldRender] = useState(false);
    const [phase, setPhase] = useState<ModalPhase>('recording');
    const [noteText, setNoteText] = useState('');
    const [processingMsgIndex, setProcessingMsgIndex] = useState(0);

    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const hasStartedRef = useRef(false);

    const {
        state: recState,
        error: recError,
        elapsedSeconds,
        startRecording,
        stopRecording,
        processRecording,
        clearError,
    } = useVoiceRecorder();

    // Hide FAB when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.dataset.voiceNoteModalOpen = 'true';
        } else {
            delete document.body.dataset.voiceNoteModalOpen;
        }
        return () => {
            delete document.body.dataset.voiceNoteModalOpen;
        };
    }, [isOpen]);

    // Open / close animation
    useEffect(() => {
        let animationTimer: ReturnType<typeof setTimeout>;
        let closeTimer: ReturnType<typeof setTimeout>;

        if (isOpen) {
            setShouldRender(true);
            setPhase('recording');
            setNoteText('');
            setProcessingMsgIndex(0);
            hasStartedRef.current = false;
            animationTimer = setTimeout(() => setIsAnimating(true), 10);
        } else {
            setIsAnimating(false);
            closeTimer = setTimeout(() => setShouldRender(false), 300);
        }

        return () => {
            clearTimeout(animationTimer);
            clearTimeout(closeTimer);
        };
    }, [isOpen]);

    // Auto-start recording when modal opens
    useEffect(() => {
        if (isOpen && shouldRender && !hasStartedRef.current) {
            hasStartedRef.current = true;
            startRecording();
        }
    }, [isOpen, shouldRender, startRecording]);

    // Cycle processing messages
    useEffect(() => {
        if (phase !== 'processing') return;
        const timer = setInterval(() => {
            setProcessingMsgIndex((i) => (i + 1) % PROCESSING_MESSAGES.length);
        }, 2000);
        return () => clearInterval(timer);
    }, [phase]);

    // Focus textarea in review phase
    useEffect(() => {
        if (phase === 'review') {
            setTimeout(() => textareaRef.current?.focus(), 100);
        }
    }, [phase]);

    // Watch for recorder errors
    useEffect(() => {
        if (recError && phase === 'processing') {
            setPhase('error');
        }
    }, [recError, phase]);

    const handleStop = useCallback(async () => {
        const blob = await stopRecording();
        if (!blob) {
            setPhase('error');
            return;
        }
        setPhase('processing');
        const result = await processRecording(blob);
        if (result) {
            setNoteText(result.bullets);
            setPhase('review');
        } else {
            setPhase('error');
        }
    }, [stopRecording, processRecording]);

    const handleCancel = useCallback(() => {
        if (recState === 'recording') {
            stopRecording();
        }
        onClose();
    }, [recState, stopRecording, onClose]);

    const handleRetry = useCallback(() => {
        clearError();
        setPhase('recording');
        hasStartedRef.current = false;
        // Will auto-start via the effect
        setTimeout(() => {
            hasStartedRef.current = true;
            startRecording();
        }, 50);
    }, [clearError, startRecording]);

    const handleSave = useCallback(() => {
        if (noteText.trim()) {
            onSaveAndComplete(noteText.trim());
        }
    }, [noteText, onSaveAndComplete]);

    const handleDiscard = useCallback(() => {
        onClose();
    }, [onClose]);

    if (!shouldRender) return null;

    return (
        <div
            className="fixed inset-0 z-[110] flex items-end justify-center"
            role="dialog"
            aria-modal="true"
            aria-label="Voice Note"
        >
            {/* Backdrop */}
            <div
                className={clsx(
                    'fixed inset-0 transition-opacity duration-300',
                    isAnimating ? 'opacity-100' : 'opacity-0'
                )}
                style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    backdropFilter: 'blur(8px)',
                    WebkitBackdropFilter: 'blur(8px)',
                }}
                onClick={handleCancel}
            />

            {/* Sheet */}
            <div
                className={clsx(
                    'relative w-full flex flex-col transition-all duration-300 ease-out overflow-hidden',
                    'bg-white dark:bg-[#2C2C2E]',
                    isAnimating ? 'translate-y-0' : 'translate-y-full'
                )}
                style={{
                    borderRadius: '24px 24px 0 0',
                    minHeight: '50vh',
                    maxHeight: '85vh',
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Recording Phase */}
                {phase === 'recording' && (
                    <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 gap-5">
                        <h2 className="text-[17px] font-semibold text-[#1a1a1a] dark:text-white">
                            Recording Note
                        </h2>
                        <p className="text-[15px] text-[#8e8e93] dark:text-[rgba(255,255,255,0.5)] text-center">
                            for &lsquo;{itemTitle}&rsquo;
                        </p>

                        {/* Stop button - red circle with white square */}
                        <button
                            type="button"
                            onClick={handleStop}
                            className="relative flex items-center justify-center active:scale-95 transition-transform"
                            style={{ width: 120, height: 120 }}
                            aria-label="Stop recording"
                        >
                            <div
                                className="absolute inset-0 rounded-full"
                                style={{
                                    backgroundColor: '#FF3B30',
                                    animation: 'voiceNotePulse 1.5s ease-in-out infinite',
                                }}
                            />
                            <Square size={36} color="#fff" fill="#fff" className="relative" />
                        </button>

                        {/* Timer with max duration */}
                        <span
                            className="text-[32px] font-light tabular-nums"
                            style={{ color: '#007aff' }}
                        >
                            {formatTime(elapsedSeconds)} / {formatTime(MAX_DURATION_SECONDS)}
                        </span>

                        {/* Cancel button */}
                        <div className="flex gap-4 mt-4">
                            <button
                                type="button"
                                onClick={handleCancel}
                                className="px-6 py-3 rounded-full text-[15px] font-medium bg-[rgba(0,0,0,0.06)] dark:bg-[rgba(255,255,255,0.1)] text-[#1a1a1a] dark:text-white"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                )}

                {/* Processing Phase */}
                {phase === 'processing' && (
                    <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 gap-5">
                        <span className="shimmer-text processing-message-fade-in" style={{ fontSize: '17px' }}>
                            {PROCESSING_MESSAGES[processingMsgIndex]}
                        </span>
                    </div>
                )}

                {/* Review Phase */}
                {phase === 'review' && (
                    <div className="flex-1 flex flex-col px-6 py-6 gap-4">
                        <h2 className="text-[17px] font-semibold text-[#1a1a1a] dark:text-white text-center">
                            Review Note
                        </h2>

                        {/* Item card preview */}
                        <div
                            className="flex items-center gap-2.5 rounded-xl px-3.5 py-3"
                            style={{
                                backgroundColor: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                            }}
                        >
                            <CategorySquircle
                                icon={displayIcon}
                                category={category}
                                size="list"
                                isDarkMode={isDarkMode}
                                ariaLabel={category ? `${category.name} category` : 'Uncategorized'}
                            />
                            <div className="flex flex-col flex-1 min-w-0">
                                <div className="flex items-baseline justify-between gap-2">
                                    <h3 className="text-[15px] font-semibold text-[#1a1a1a] dark:text-white leading-tight truncate">
                                        {itemTitle}
                                    </h3>
                                    <span className="text-xs text-[#8e8e93] dark:text-[rgba(255,255,255,0.5)] whitespace-nowrap flex-shrink-0">
                                        {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-2 mt-0.5">
                                    <span
                                        className="text-xs font-medium tracking-wide uppercase"
                                        style={category
                                            ? { color: getCategoryColors(category.name, category.color, isDarkMode).color }
                                            : { color: isDarkMode ? '#9CA3AF' : '#374151' }
                                        }
                                    >
                                        {category?.name || 'Uncategorized'}
                                    </span>
                                    <span className="text-xs font-medium text-green-600 dark:text-green-400 uppercase tracking-wide">
                                        Completed
                                    </span>
                                </div>
                            </div>
                        </div>

                        <textarea
                            ref={textareaRef}
                            value={noteText}
                            onChange={(e) => setNoteText(e.target.value)}
                            className={clsx(
                                'w-full flex-1 min-h-[160px] resize-none outline-none rounded-xl p-4',
                                'bg-[rgba(0,0,0,0.04)] dark:bg-[rgba(255,255,255,0.06)]',
                                'text-[#1a1a1a] dark:text-white',
                                'text-base leading-relaxed'
                            )}
                        />
                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={handleDiscard}
                                className="flex-1 py-3 rounded-full text-[15px] font-medium bg-[rgba(0,0,0,0.06)] dark:bg-[rgba(255,255,255,0.1)] text-[#ff3b30]"
                            >
                                Discard
                            </button>
                            <button
                                type="button"
                                onClick={handleSave}
                                className="flex-1 py-3 rounded-full text-[15px] font-semibold text-white"
                                style={{ backgroundColor: '#007aff' }}
                            >
                                Save & Complete
                            </button>
                        </div>
                    </div>
                )}

                {/* Error Phase */}
                {phase === 'error' && (
                    <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 gap-5">
                        <p className="text-[15px] text-[#ff3b30] text-center">
                            {recError || 'Something went wrong. Please try again.'}
                        </p>
                        <div className="flex gap-4">
                            <button
                                type="button"
                                onClick={handleCancel}
                                className="px-6 py-3 rounded-full text-[15px] font-medium bg-[rgba(0,0,0,0.06)] dark:bg-[rgba(255,255,255,0.1)] text-[#1a1a1a] dark:text-white"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleRetry}
                                className="px-6 py-3 rounded-full text-[15px] font-semibold text-white"
                                style={{ backgroundColor: '#007aff' }}
                            >
                                Try Again
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Pulse animation keyframes */}
            <style jsx>{`
                @keyframes voiceNotePulse {
                    0%, 100% { transform: scale(1); opacity: 1; }
                    50% { transform: scale(1.08); opacity: 0.85; }
                }
            `}</style>
        </div>
    );
}

'use client';

import { useState, useEffect, useRef } from 'react';
import clsx from 'clsx';
import { VoiceNoteButton } from '@/features/attachments/components/VoiceNoteButton';
import { CloseButton } from '@/shared/components/layout/CloseButton';

interface AddNoteModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialText?: string;
    onSave: (text: string) => Promise<void>;
    onShowToast?: (message: string) => void;
}

export function AddNoteModal({ isOpen, onClose, initialText = '', onSave, onShowToast }: AddNoteModalProps) {
    const [noteText, setNoteText] = useState(initialText);
    const [saving, setSaving] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);
    const [shouldRender, setShouldRender] = useState(false);
    const [voiceError, setVoiceError] = useState<string | null>(null);

    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const modalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let animationTimer: ReturnType<typeof setTimeout>;
        let focusTimer: ReturnType<typeof setTimeout>;
        let closeTimer: ReturnType<typeof setTimeout>;

        if (isOpen) {
            setShouldRender(true);
            setNoteText(initialText);
            setSaving(false); // Reset saving state on open
            animationTimer = setTimeout(() => {
                setIsAnimating(true);
                // Focus textarea after animation starts
                focusTimer = setTimeout(() => textareaRef.current?.focus(), 100);
            }, 10);
        } else {
            setIsAnimating(false);
            closeTimer = setTimeout(() => {
                setShouldRender(false);
            }, 300);
        }

        return () => {
            clearTimeout(animationTimer);
            clearTimeout(focusTimer);
            clearTimeout(closeTimer);
        };
    }, [isOpen, initialText]);

    // Handle Escape key
    useEffect(() => {
        if (!isOpen) return;
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleEscape);
        return () => window.removeEventListener('keydown', handleEscape);
    }, [isOpen, onClose]);

    if (!shouldRender) return null;

    const handleSave = async () => {
        if (!noteText.trim()) return;
        setSaving(true);
        try {
            await onSave(noteText.trim());
            onClose();
        } finally {
            setSaving(false);
        }
    };

    const handleBackdropClick = () => {
        onClose();
    };

    const handleTranscribed = (bullets: string) => {
        setNoteText(prev => {
            if (!prev.trim()) return bullets;
            return prev.trim() + '\n\n' + bullets;
        });
    };

    const handleVoiceError = (message: string) => {
        // Check if it's a "no speech detected" error for inline display
        if (message.toLowerCase().includes('no speech detected')) {
            setVoiceError('No speech detected');
            setTimeout(() => setVoiceError(null), 3000);
        } else {
            // For other errors, use the toast
            onShowToast?.(message);
        }
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex items-end justify-center"
            role="dialog"
            aria-modal="true"
        >
            {/* Backdrop */}
            <div
                className={clsx(
                    "fixed inset-0 transition-opacity backdrop-dark",
                    isAnimating ? "opacity-100" : "opacity-0"
                )}
                style={{
                    backgroundColor: 'var(--backdrop-color)',
                    backdropFilter: 'blur(var(--backdrop-blur))',
                    WebkitBackdropFilter: 'blur(var(--backdrop-blur))',
                    transitionDuration: 'var(--duration-normal)'
                }}
                onClick={handleBackdropClick}
            />

            {/* Modal */}
            <div
                ref={modalRef}
                className={clsx(
                    "relative w-full max-h-[85%] flex flex-col overflow-hidden",
                    "bg-white dark:bg-[var(--surface-secondary)]",
                    isAnimating ? "translate-y-0" : "translate-y-full"
                )}
                style={{
                    borderRadius: 'var(--radius-2xl) var(--radius-2xl) 0 0',
                    padding: '20px',
                    transitionProperty: 'transform',
                    transitionDuration: 'var(--duration-sheet)',
                    transitionTimingFunction: 'var(--easing-sheet)'
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Drag Handle */}
                <div className="flex justify-center mb-5">
                    <div
                        className="rounded-full bg-[rgba(0,0,0,0.2)] dark:bg-[rgba(255,255,255,0.3)]"
                        style={{
                            width: '36px',
                            height: '5px'
                        }}
                    />
                </div>

                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <h2
                        className="text-[22px] font-bold"
                        style={{ color: 'var(--text-primary)' }}
                    >
                        Add Note
                    </h2>
                    <CloseButton onClick={onClose} size="sm" />
                </div>

                {/* Form Content */}
                <div className="flex-1 overflow-y-auto">
                    {/* Label */}
                    <div className="flex items-center justify-between" style={{ marginBottom: '8px' }}>
                        <label
                            htmlFor="note-textarea"
                            className="block text-[13px] font-medium uppercase"
                            style={{
                                letterSpacing: '0.5px',
                                color: 'var(--text-label)'
                            }}
                        >
                            Note
                        </label>
                        <div className="flex items-center gap-2">
                            {voiceError && (
                                <span
                                    className="text-red-500 dark:text-red-400 text-sm animate-fade-out"
                                    style={{
                                        fontSize: '13px'
                                    }}
                                >
                                    {voiceError}
                                </span>
                            )}
                            <VoiceNoteButton
                                onTranscribed={handleTranscribed}
                                onError={handleVoiceError}
                                disabled={saving || !isOpen}
                            />
                        </div>
                    </div>

                    {/* Textarea */}
                    <textarea
                        ref={textareaRef}
                        id="note-textarea"
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        placeholder="Add notes about this task..."
                        className={clsx(
                            "w-full bg-[rgba(0,0,0,0.03)] dark:bg-[rgba(255,255,255,0.1)]",
                            "border border-[rgba(0,0,0,0.1)] dark:border-[rgba(255,255,255,0.15)]",
                            "text-black dark:text-white",
                            "placeholder:text-[rgba(0,0,0,0.3)] dark:placeholder:text-[rgba(255,255,255,0.4)]",
                            "focus:border-[#0A84FF] focus:bg-[rgba(0,0,0,0.05)] dark:focus:bg-[rgba(255,255,255,0.12)]",
                            "outline-none transition-all duration-200"
                        )}
                        style={{
                            borderRadius: '12px',
                            fontSize: '16px',
                            padding: '14px 16px',
                            minHeight: '100px',
                            resize: 'vertical'
                        }}
                    />

                    {/* Helper Text */}
                    <p
                        className="text-[rgba(0,0,0,0.4)] dark:text-[rgba(255,255,255,0.5)]"
                        style={{
                            fontSize: '13px',
                            marginTop: '8px'
                        }}
                    >
                        Add any helpful information or reminders
                    </p>
                </div>

                {/* Action Buttons */}
                <div
                    className="flex gap-3"
                    style={{ marginTop: '24px' }}
                >
                    {/* Cancel Button */}
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 bg-[rgba(0,0,0,0.05)] dark:bg-[rgba(255,255,255,0.1)] text-black dark:text-white hover:opacity-80 transition-all"
                        style={{
                            padding: '14px',
                            borderRadius: '12px',
                            fontSize: '16px',
                            fontWeight: 600,
                            border: 'none',
                            cursor: 'pointer'
                        }}
                    >
                        Cancel
                    </button>

                    {/* Save Button */}
                    <button
                        onClick={handleSave}
                        disabled={saving || !noteText.trim()}
                        className="flex-1 text-white hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                            padding: '14px',
                            borderRadius: '12px',
                            fontSize: '16px',
                            fontWeight: 600,
                            backgroundColor: '#0A84FF',
                            border: 'none',
                            cursor: noteText.trim() ? 'pointer' : 'not-allowed'
                        }}
                    >
                        {saving ? 'Saving...' : 'Save'}
                    </button>
                </div>
            </div>
        </div>
    );
}

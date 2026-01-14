'use client';

import { useState, useEffect, useRef } from 'react';
import clsx from 'clsx';

interface VoiceSummaryModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialText: string;
    onSave: (text: string) => Promise<void>;
}

export function VoiceSummaryModal({ isOpen, onClose, initialText, onSave }: VoiceSummaryModalProps) {
    const [summaryText, setSummaryText] = useState(initialText);
    const [saving, setSaving] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);
    const [shouldRender, setShouldRender] = useState(false);

    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const modalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let animationTimer: ReturnType<typeof setTimeout>;
        let focusTimer: ReturnType<typeof setTimeout>;
        let closeTimer: ReturnType<typeof setTimeout>;

        if (isOpen) {
            setShouldRender(true);
            setSummaryText(initialText);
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
        if (!summaryText.trim()) return;
        setSaving(true);
        try {
            await onSave(summaryText.trim());
            onClose();
        } finally {
            setSaving(false);
        }
    };

    const handleBackdropClick = () => {
        onClose();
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
                    "fixed inset-0 transition-opacity duration-300",
                    isAnimating ? "opacity-100" : "opacity-0"
                )}
                style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    backdropFilter: 'blur(8px)',
                    WebkitBackdropFilter: 'blur(8px)'
                }}
                onClick={handleBackdropClick}
            />
            {/* Dark mode backdrop override via CSS class */}
            <style jsx>{`
                @media (prefers-color-scheme: dark) {
                    .backdrop-dark {
                        background-color: rgba(0, 0, 0, 0.5) !important;
                    }
                }
                :global(.dark) .backdrop-dark {
                    background-color: rgba(0, 0, 0, 0.5) !important;
                }
            `}</style>

            {/* Modal */}
            <div
                ref={modalRef}
                className={clsx(
                    "relative w-full max-h-[85%] bg-white dark:bg-[#2C2C2E] flex flex-col transition-all duration-300 ease-out overflow-hidden",
                    isAnimating ? "translate-y-0" : "translate-y-full"
                )}
                style={{
                    borderRadius: '24px 24px 0 0',
                    padding: '20px'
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

                {/* Header with AI Badge */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                        <h2
                            className="text-black dark:text-white"
                            style={{
                                fontSize: '22px',
                                fontWeight: 700
                            }}
                        >
                            Voice Summary
                        </h2>
                        <span
                            style={{
                                fontSize: '10px',
                                fontWeight: 600,
                                color: '#000000',
                                backgroundColor: '#FFD60A',
                                padding: '3px 7px',
                                borderRadius: '4px',
                                textTransform: 'uppercase',
                                letterSpacing: '0.3px'
                            }}
                        >
                            AI
                        </span>
                    </div>
                    <button
                        onClick={onClose}
                        className="flex items-center justify-center bg-[rgba(0,0,0,0.05)] dark:bg-[rgba(255,255,255,0.1)] hover:opacity-80 transition-opacity"
                        style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%'
                        }}
                        aria-label="Close"
                    >
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="text-[rgba(0,0,0,0.6)] dark:text-[rgba(255,255,255,0.8)]"
                        >
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>

                {/* Form Content */}
                <div className="flex-1 overflow-y-auto">
                    {/* Textarea with Yellow Border */}
                    <textarea
                        ref={textareaRef}
                        value={summaryText}
                        onChange={(e) => setSummaryText(e.target.value)}
                        placeholder="AI-generated summary will appear here..."
                        className={clsx(
                            "w-full bg-[rgba(0,0,0,0.03)] dark:bg-[rgba(255,255,255,0.1)]",
                            "text-black dark:text-white",
                            "placeholder:text-[rgba(0,0,0,0.3)] dark:placeholder:text-[rgba(255,255,255,0.4)]",
                            "focus:bg-[rgba(0,0,0,0.05)] dark:focus:bg-[rgba(255,255,255,0.12)]",
                            "outline-none transition-all duration-200"
                        )}
                        style={{
                            borderRadius: '12px',
                            fontSize: '16px',
                            padding: '14px 16px',
                            minHeight: '120px',
                            resize: 'vertical',
                            border: '2px solid #FFD60A'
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
                        Edit the AI summary if needed before saving
                    </p>
                </div>

                {/* Action Buttons */}
                <div
                    className="flex gap-3"
                    style={{ marginTop: '24px' }}
                >
                    {/* Cancel Button */}
                    <button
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
                        disabled={saving || !summaryText.trim()}
                        className="flex-1 text-white hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                            padding: '14px',
                            borderRadius: '12px',
                            fontSize: '16px',
                            fontWeight: 600,
                            backgroundColor: '#0A84FF',
                            border: 'none',
                            cursor: summaryText.trim() ? 'pointer' : 'not-allowed'
                        }}
                    >
                        {saving ? 'Saving...' : 'Save'}
                    </button>
                </div>
            </div>
        </div>
    );
}

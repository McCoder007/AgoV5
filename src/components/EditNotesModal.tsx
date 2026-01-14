'use client';

import { useState, useEffect, useRef } from 'react';
import clsx from 'clsx';

interface EditNotesModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialText?: string;
    onSave: (text: string) => Promise<void>;
    onShowToast: (message: string) => void;
    voiceSummaries?: string[];
    onAddVoiceSummary: () => void;
    onRemoveVoiceSummary: (index: number) => Promise<void>;
    photos?: string[];
    onAddPhoto: () => void;
    onRemovePhoto: (index: number) => Promise<void>;
}

export function EditNotesModal({ isOpen, onClose, initialText = '', onSave, onShowToast, voiceSummaries = [], onAddVoiceSummary, onRemoveVoiceSummary, photos = [], onAddPhoto, onRemovePhoto }: EditNotesModalProps) {
    const [noteText, setNoteText] = useState(initialText);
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

    const handleVoiceSummaryClick = () => {
        onClose(); // Close this modal first
        onAddVoiceSummary(); // Then open the recording modal
    };

    const handlePhotoClick = () => {
        onClose(); // Close this modal first
        onAddPhoto(); // Then open the photo picker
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

                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <h2
                        className="text-black dark:text-white"
                        style={{
                            fontSize: '22px',
                            fontWeight: 700
                        }}
                    >
                        Edit Notes
                    </h2>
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
                    {/* Note Section */}
                    <div style={{ marginBottom: '20px' }}>
                        <label
                            htmlFor="note-textarea"
                            className="block text-[rgba(0,0,0,0.5)] dark:text-[rgba(255,255,255,0.6)]"
                            style={{
                                fontSize: '13px',
                                fontWeight: 500,
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px',
                                marginBottom: '8px'
                            }}
                        >
                            Note
                        </label>

                        <textarea
                            ref={textareaRef}
                            id="note-textarea"
                            value={noteText}
                            onChange={(e) => setNoteText(e.target.value)}
                            placeholder="Add details about this task..."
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
                    </div>

                    {/* Voice Summaries Section */}
                    <div style={{ marginBottom: '20px' }}>
                        {/* Label with AI Badge */}
                        <div className="flex items-center gap-2" style={{ marginBottom: '8px' }}>
                            <span
                                className="text-[rgba(0,0,0,0.5)] dark:text-[rgba(255,255,255,0.6)]"
                                style={{
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px'
                                }}
                            >
                                Voice Summaries
                            </span>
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

                        {/* Existing Voice Summaries */}
                        {voiceSummaries.length > 0 && (
                            <div className="space-y-2" style={{ marginBottom: '12px' }}>
                                {voiceSummaries.map((summary, index) => (
                                    <div
                                        key={index}
                                        className="flex items-start gap-[10px] bg-[rgba(255,255,255,0.08)] dark:bg-[rgba(255,255,255,0.08)]"
                                        style={{
                                            borderRadius: '8px',
                                            padding: '12px'
                                        }}
                                    >
                                        {/* Mic Icon */}
                                        <svg
                                            width="18"
                                            height="18"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="rgba(255, 255, 255, 0.6)"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="flex-shrink-0"
                                            style={{ marginTop: '2px' }}
                                        >
                                            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                                            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                                            <line x1="12" y1="19" x2="12" y2="23" />
                                            <line x1="8" y1="23" x2="16" y2="23" />
                                        </svg>
                                        {/* Summary Text */}
                                        <p
                                            className="flex-1 text-[rgba(255,255,255,0.85)]"
                                            style={{
                                                fontSize: '14px',
                                                lineHeight: '1.4'
                                            }}
                                        >
                                            {summary}
                                        </p>
                                        {/* Remove Button */}
                                        <button
                                            onClick={() => onRemoveVoiceSummary(index)}
                                            className="flex items-center justify-center flex-shrink-0 bg-[rgba(255,255,255,0.1)] hover:opacity-80 transition-opacity"
                                            style={{
                                                width: '24px',
                                                height: '24px',
                                                borderRadius: '50%'
                                            }}
                                            aria-label="Remove voice summary"
                                        >
                                            <svg
                                                width="12"
                                                height="12"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                className="text-[rgba(255,255,255,0.6)]"
                                            >
                                                <line x1="18" y1="6" x2="6" y2="18" />
                                                <line x1="6" y1="6" x2="18" y2="18" />
                                            </svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Add Voice Summary Button */}
                        <button
                            onClick={handleVoiceSummaryClick}
                            className="w-full flex items-center justify-center gap-2 transition-opacity hover:opacity-80 bg-[rgba(0,0,0,0.03)] dark:bg-[rgba(255,255,255,0.05)] border border-dashed border-[rgba(0,0,0,0.15)] dark:border-[rgba(255,255,255,0.2)]"
                            style={{
                                padding: '12px',
                                borderRadius: '8px'
                            }}
                        >
                            {/* Mic Icon */}
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="#0A84FF"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                                <line x1="12" y1="19" x2="12" y2="23" />
                                <line x1="8" y1="23" x2="16" y2="23" />
                            </svg>
                            <span
                                style={{
                                    fontSize: '14px',
                                    fontWeight: 500,
                                    color: '#0A84FF'
                                }}
                            >
                                + Add Voice Summary
                            </span>
                        </button>

                        {/* Helper Text */}
                        <p
                            className="text-[rgba(0,0,0,0.4)] dark:text-[rgba(255,255,255,0.5)]"
                            style={{
                                fontSize: '13px',
                                marginTop: '8px'
                            }}
                        >
                            AI will summarize what you say into text
                        </p>
                    </div>

                    {/* Photos Section */}
                    <div style={{ marginBottom: '20px' }}>
                        <label
                            className="block text-[rgba(0,0,0,0.5)] dark:text-[rgba(255,255,255,0.6)]"
                            style={{
                                fontSize: '13px',
                                fontWeight: 500,
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px',
                                marginBottom: '8px'
                            }}
                        >
                            Photos
                        </label>

                        {/* Photo Grid */}
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(3, 1fr)',
                                gap: '8px'
                            }}
                        >
                            {/* Existing Photos */}
                            {photos.map((photo, index) => (
                                <div
                                    key={index}
                                    className="relative bg-[rgba(255,255,255,0.1)] dark:bg-[rgba(255,255,255,0.1)]"
                                    style={{
                                        aspectRatio: '1 / 1',
                                        borderRadius: '8px',
                                        overflow: 'hidden'
                                    }}
                                >
                                    <img
                                        src={photo}
                                        alt={`Photo ${index + 1}`}
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover'
                                        }}
                                    />
                                    {/* Remove Button Overlay */}
                                    <button
                                        onClick={() => onRemovePhoto(index)}
                                        className="absolute flex items-center justify-center hover:opacity-80 transition-opacity"
                                        style={{
                                            top: '4px',
                                            right: '4px',
                                            width: '24px',
                                            height: '24px',
                                            borderRadius: '50%',
                                            backgroundColor: 'rgba(0, 0, 0, 0.7)'
                                        }}
                                        aria-label="Remove photo"
                                    >
                                        <svg
                                            width="12"
                                            height="12"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="white"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <line x1="18" y1="6" x2="6" y2="18" />
                                            <line x1="6" y1="6" x2="18" y2="18" />
                                        </svg>
                                    </button>
                                </div>
                            ))}

                            {/* Add Photo Button - only show if under limit */}
                            {photos.length < 6 && (
                                <button
                                    onClick={handlePhotoClick}
                                    className="flex items-center justify-center transition-opacity hover:opacity-80 bg-[rgba(0,0,0,0.03)] dark:bg-[rgba(255,255,255,0.05)] border-2 border-dashed border-[rgba(0,0,0,0.15)] dark:border-[rgba(255,255,255,0.2)]"
                                    style={{
                                        aspectRatio: '1 / 1',
                                        borderRadius: '8px'
                                    }}
                                >
                                    {/* Plus Icon */}
                                    <svg
                                        width="24"
                                        height="24"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        className="stroke-[rgba(0,0,0,0.4)] dark:stroke-[rgba(255,255,255,0.5)]"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <line x1="12" y1="5" x2="12" y2="19" />
                                        <line x1="5" y1="12" x2="19" y2="12" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </div>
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
                        disabled={saving}
                        className="flex-1 text-white hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                            padding: '14px',
                            borderRadius: '12px',
                            fontSize: '16px',
                            fontWeight: 600,
                            backgroundColor: '#0A84FF',
                            border: 'none',
                            cursor: 'pointer'
                        }}
                    >
                        {saving ? 'Saving...' : 'Save'}
                    </button>
                </div>
            </div>
        </div>
    );
}

'use client';

import { useState, useEffect, useRef } from 'react';
import clsx from 'clsx';

interface VoiceRecordingModalProps {
    isOpen: boolean;
    onClose: () => void;
    onStopRecording: () => void;
}

export function VoiceRecordingModal({ isOpen, onClose, onStopRecording }: VoiceRecordingModalProps) {
    const [isAnimating, setIsAnimating] = useState(false);
    const [shouldRender, setShouldRender] = useState(false);
    const modalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let animationTimer: ReturnType<typeof setTimeout>;
        let closeTimer: ReturnType<typeof setTimeout>;

        if (isOpen) {
            setShouldRender(true);
            animationTimer = setTimeout(() => {
                setIsAnimating(true);
            }, 10);
        } else {
            setIsAnimating(false);
            closeTimer = setTimeout(() => {
                setShouldRender(false);
            }, 300);
        }

        return () => {
            clearTimeout(animationTimer);
            clearTimeout(closeTimer);
        };
    }, [isOpen]);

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
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    backdropFilter: 'blur(8px)',
                    WebkitBackdropFilter: 'blur(8px)'
                }}
                onClick={handleBackdropClick}
            />

            {/* Modal */}
            <div
                ref={modalRef}
                className={clsx(
                    "relative w-full max-h-[85%] bg-[#2C2C2E] flex flex-col transition-all duration-300 ease-out overflow-hidden",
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
                        className="rounded-full bg-[rgba(255,255,255,0.3)]"
                        style={{
                            width: '36px',
                            height: '5px'
                        }}
                    />
                </div>

                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <h2
                        className="text-white"
                        style={{
                            fontSize: '22px',
                            fontWeight: 700
                        }}
                    >
                        Voice Note
                    </h2>
                    <button
                        onClick={onClose}
                        className="flex items-center justify-center bg-[rgba(255,255,255,0.1)] hover:opacity-80 transition-opacity"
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
                            className="text-[rgba(255,255,255,0.8)]"
                        >
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>

                {/* Recording Interface */}
                <div
                    className="flex flex-col items-center"
                    style={{
                        padding: '40px 20px'
                    }}
                >
                    {/* Pulsing Microphone Circle */}
                    <div
                        className="flex items-center justify-center animate-pulse-recording"
                        style={{
                            width: '120px',
                            height: '120px',
                            borderRadius: '50%',
                            backgroundColor: 'rgba(255, 59, 48, 0.2)',
                            border: '3px solid #FF3B30',
                            marginBottom: '24px'
                        }}
                    >
                        {/* Microphone Icon */}
                        <svg
                            width="48"
                            height="48"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#FF3B30"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                            <line x1="12" y1="19" x2="12" y2="23" />
                            <line x1="8" y1="23" x2="16" y2="23" />
                        </svg>
                    </div>

                    {/* Status Text */}
                    <span
                        style={{
                            fontSize: '18px',
                            fontWeight: 600,
                            color: '#FF3B30',
                            marginBottom: '8px'
                        }}
                    >
                        Recording
                    </span>

                    {/* Timer */}
                    <span
                        style={{
                            fontSize: '32px',
                            fontWeight: 700,
                            color: 'white',
                            marginBottom: '32px'
                        }}
                    >
                        0:08
                    </span>

                    {/* Action Buttons */}
                    <div
                        className="flex justify-center"
                        style={{
                            gap: '16px'
                        }}
                    >
                        {/* Cancel Button */}
                        <button
                            onClick={onClose}
                            className="flex items-center justify-center hover:opacity-80 transition-opacity"
                            style={{
                                width: '64px',
                                height: '64px',
                                borderRadius: '50%',
                                backgroundColor: 'rgba(255, 255, 255, 0.1)'
                            }}
                            aria-label="Cancel recording"
                        >
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="rgba(255, 255, 255, 0.8)"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>

                        {/* Stop Button */}
                        <button
                            onClick={onStopRecording}
                            className="flex items-center justify-center hover:opacity-90 transition-opacity"
                            style={{
                                width: '64px',
                                height: '64px',
                                borderRadius: '12px',
                                backgroundColor: '#FF3B30'
                            }}
                            aria-label="Stop recording"
                        >
                            {/* Square Icon */}
                            <div
                                style={{
                                    width: '24px',
                                    height: '24px',
                                    backgroundColor: 'white',
                                    borderRadius: '2px'
                                }}
                            />
                        </button>
                    </div>

                    {/* Helper Text */}
                    <p
                        style={{
                            fontSize: '13px',
                            color: 'rgba(255, 255, 255, 0.5)',
                            marginTop: '24px'
                        }}
                    >
                        Tap stop when finished recording
                    </p>
                </div>
            </div>

            {/* CSS Animation */}
            <style jsx>{`
                @keyframes pulse-recording {
                    0%, 100% {
                        transform: scale(1);
                        opacity: 1;
                    }
                    50% {
                        transform: scale(1.05);
                        opacity: 0.8;
                    }
                }
                .animate-pulse-recording {
                    animation: pulse-recording 1.5s ease-in-out infinite;
                }
            `}</style>
        </div>
    );
}

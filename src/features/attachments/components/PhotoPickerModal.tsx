'use client';

import { useState, useEffect, useRef } from 'react';
import clsx from 'clsx';

interface PhotoPickerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectPhoto: (source: 'camera' | 'library') => void;
}

export function PhotoPickerModal({ isOpen, onClose, onSelectPhoto }: PhotoPickerModalProps) {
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

    const handleOptionClick = (source: 'camera' | 'library') => {
        onSelectPhoto(source);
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
            {/* Dark mode backdrop override */}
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
                        Add Photo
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

                {/* Picker Options */}
                <div
                    className="flex flex-col"
                    style={{ padding: '0', gap: '12px' }}
                >
                    {/* Take Photo Option */}
                    <button
                        onClick={() => handleOptionClick('camera')}
                        className="flex items-center transition-colors bg-[rgba(255,255,255,0.1)] dark:bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.15)] dark:border-[rgba(255,255,255,0.15)] hover:bg-[rgba(255,255,255,0.15)] dark:hover:bg-[rgba(255,255,255,0.15)] active:bg-[rgba(255,255,255,0.15)]"
                        style={{
                            padding: '16px',
                            borderRadius: '12px',
                            gap: '12px',
                            cursor: 'pointer'
                        }}
                    >
                        {/* Icon Container */}
                        <div
                            className="flex items-center justify-center"
                            style={{
                                width: '32px',
                                height: '32px',
                                backgroundColor: 'rgba(10, 132, 255, 0.2)',
                                borderRadius: '8px'
                            }}
                        >
                            {/* Camera Icon */}
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="#0A84FF"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                <circle cx="12" cy="13" r="4" />
                            </svg>
                        </div>
                        <span
                            className="text-white"
                            style={{
                                fontSize: '16px',
                                fontWeight: 500
                            }}
                        >
                            Take Photo
                        </span>
                    </button>

                    {/* Choose from Library Option */}
                    <button
                        onClick={() => handleOptionClick('library')}
                        className="flex items-center transition-colors bg-[rgba(255,255,255,0.1)] dark:bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.15)] dark:border-[rgba(255,255,255,0.15)] hover:bg-[rgba(255,255,255,0.15)] dark:hover:bg-[rgba(255,255,255,0.15)] active:bg-[rgba(255,255,255,0.15)]"
                        style={{
                            padding: '16px',
                            borderRadius: '12px',
                            gap: '12px',
                            cursor: 'pointer'
                        }}
                    >
                        {/* Icon Container */}
                        <div
                            className="flex items-center justify-center"
                            style={{
                                width: '32px',
                                height: '32px',
                                backgroundColor: 'rgba(10, 132, 255, 0.2)',
                                borderRadius: '8px'
                            }}
                        >
                            {/* Image/Gallery Icon */}
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="#0A84FF"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                <circle cx="8.5" cy="8.5" r="1.5" />
                                <polyline points="21 15 16 10 5 21" />
                            </svg>
                        </div>
                        <span
                            className="text-white"
                            style={{
                                fontSize: '16px',
                                fontWeight: 500
                            }}
                        >
                            Choose from Library
                        </span>
                    </button>
                </div>

                {/* Cancel Button */}
                <div style={{ marginTop: '24px' }}>
                    <button
                        onClick={onClose}
                        className="w-full bg-[rgba(0,0,0,0.05)] dark:bg-[rgba(255,255,255,0.1)] text-black dark:text-white hover:opacity-80 transition-all"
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
                </div>
            </div>
        </div>
    );
}

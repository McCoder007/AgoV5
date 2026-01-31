'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle } from 'lucide-react';
import clsx from 'clsx';
import { clearDatabase } from '@/lib/storage/db';

interface ClearDataDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onCleared: () => void;
}

export function ClearDataDialog({ isOpen, onClose, onCleared }: ClearDataDialogProps) {
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [isEntering, setIsEntering] = useState(false);
    const [shouldRender, setShouldRender] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const dialogRef = useRef<HTMLDivElement>(null);

    // Detect dark mode
    useEffect(() => {
        const checkDarkMode = () => {
            setIsDarkMode(document.documentElement.classList.contains('dark'));
        };
        checkDarkMode();
        const observer = new MutationObserver(checkDarkMode);
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class'],
        });
        return () => observer.disconnect();
    }, []);

    // Handle open/close animations
    useEffect(() => {
        if (isOpen) {
            setShouldRender(true);
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    setIsEntering(true);
                });
            });
        } else if (shouldRender) {
            setIsEntering(false);
            setTimeout(() => {
                setShouldRender(false);
            }, 200);
        }
    }, [isOpen, shouldRender]);

    // Keyboard navigation
    useEffect(() => {
        if (!isOpen || !shouldRender) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, shouldRender, onClose]);

    const handleDelete = useCallback(async () => {
        setIsDeleting(true);
        try {
            await clearDatabase();
            onCleared();
            window.location.href = '/';
        } catch (error) {
            console.error('Failed to clear database:', error);
            setIsDeleting(false);
        }
    }, [onCleared]);

    if (!shouldRender) return null;

    const dialogContent = (
        <>
            {/* Backdrop */}
            <div
                className={clsx(
                    'fixed inset-0 z-[1001] transition-opacity',
                    isEntering ? 'opacity-100' : 'opacity-0'
                )}
                style={{
                    background: isDarkMode ? 'rgba(0, 0, 0, 0.6)' : 'rgba(0, 0, 0, 0.4)',
                    transitionDuration: '0.2s',
                    transitionTimingFunction: 'ease',
                }}
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Dialog */}
            <div
                ref={dialogRef}
                className={clsx(
                    'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[1002] transition-all',
                    isEntering ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                )}
                style={{
                    width: 'calc(100% - 48px)',
                    maxWidth: '320px',
                    background: isDarkMode ? '#2c2c2e' : '#ffffff',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    transitionDuration: '0.2s',
                    transitionTimingFunction: 'cubic-bezier(0.32, 0.72, 0, 1)',
                }}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="clear-data-title"
                aria-describedby="clear-data-description"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Content */}
                <div className="p-5 text-center">
                    <div
                        className="w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center"
                        style={{ background: isDarkMode ? 'rgba(239, 68, 68, 0.15)' : 'rgba(239, 68, 68, 0.1)' }}
                    >
                        <AlertTriangle size={24} className="text-red-500" />
                    </div>
                    <h2
                        id="clear-data-title"
                        className="text-lg font-semibold mb-2"
                        style={{ color: isDarkMode ? '#ffffff' : '#000000' }}
                    >
                        Delete Entry?
                    </h2>
                    <p
                        id="clear-data-description"
                        className="text-sm mb-1"
                        style={{ color: '#8e8e93' }}
                    >
                        This action cannot be undone.
                    </p>
                    <p
                        className="text-sm"
                        style={{ color: '#8e8e93' }}
                    >
                        All items, logs, categories, and preferences will be permanently deleted.
                    </p>
                </div>

                {/* Actions */}
                <div
                    className="flex border-t"
                    style={{ borderColor: isDarkMode ? '#38383a' : '#e5e5ea' }}
                >
                    <button
                        onClick={onClose}
                        disabled={isDeleting}
                        className="flex-1 py-3.5 text-base font-medium transition-colors disabled:opacity-50"
                        style={{
                            color: '#007aff',
                            borderRight: `0.5px solid ${isDarkMode ? '#38383a' : '#e5e5ea'}`,
                        }}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="flex-1 py-3.5 text-base font-semibold text-red-500 transition-colors disabled:opacity-50"
                    >
                        {isDeleting ? 'Deleting...' : 'Delete'}
                    </button>
                </div>
            </div>
        </>
    );

    if (typeof window === 'undefined') return null;
    return createPortal(dialogContent, document.body);
}

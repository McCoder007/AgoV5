'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Moon, Sun, Monitor, Type, AlignJustify } from 'lucide-react';
import clsx from 'clsx';
import { applyTheme } from '@/lib/themeUtils';
import { ToggleSwitch } from '@/shared/components/forms/ToggleSwitch';
import { BackButton } from '@/shared/components/layout/BackButton';

interface AppearanceSheetProps {
    isOpen: boolean;
    onClose: () => void;
    prefs: {
        theme: 'system' | 'light' | 'dark';
        density: 'regular' | 'compact';
    };
    onPrefsUpdate: (updates: Partial<{ theme: 'system' | 'light' | 'dark'; density: 'regular' | 'compact' }>) => void;
    onAppearanceChangeComplete?: () => void;
}

const themes = [
    { value: 'system', label: 'System', icon: Monitor },
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
] as const;

const densities = [
    { value: 'regular', label: 'Standard', icon: AlignJustify },
    { value: 'compact', label: 'Compact', icon: Type },
] as const;

export function AppearanceSheet({ isOpen, onClose, prefs, onPrefsUpdate, onAppearanceChangeComplete }: AppearanceSheetProps) {
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [isEntering, setIsEntering] = useState(false);
    const [shouldRender, setShouldRender] = useState(false);
    const sheetRef = useRef<HTMLDivElement>(null);
    const handleRef = useRef<HTMLDivElement>(null);
    const touchStartY = useRef<number>(0);
    const touchCurrentY = useRef<number>(0);
    const isDragging = useRef(false);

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
            }, 350);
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

    // Swipe-to-close gesture
    const handleTouchStart = useCallback((e: React.TouchEvent) => {
        if (e.target === handleRef.current || handleRef.current?.contains(e.target as Node)) {
            touchStartY.current = e.touches[0].clientY;
            touchCurrentY.current = touchStartY.current;
            isDragging.current = true;
        }
    }, []);

    const handleTouchMove = useCallback((e: React.TouchEvent) => {
        if (!isDragging.current) return;
        touchCurrentY.current = e.touches[0].clientY;
        const deltaY = touchCurrentY.current - touchStartY.current;

        if (deltaY > 0 && sheetRef.current) {
            sheetRef.current.style.transform = `translateY(${deltaY}px)`;
        }
    }, []);

    const handleTouchEnd = useCallback(() => {
        if (!isDragging.current) return;
        isDragging.current = false;

        const deltaY = touchCurrentY.current - touchStartY.current;
        const velocity = Math.abs(deltaY) / 200;

        if (deltaY > 100 || velocity > 0.5) {
            onClose();
        } else if (sheetRef.current) {
            sheetRef.current.style.transform = '';
        }
    }, [onClose]);

    const handleApplyTheme = async (theme: typeof prefs.theme) => {
        applyTheme(theme);
        try {
            await onPrefsUpdate({ theme });
        } catch (error) {
            console.error('Failed to save theme preference:', error);
        }
        if (onAppearanceChangeComplete) {
            setTimeout(() => {
                onAppearanceChangeComplete();
            }, 300);
        }
    };

    const handleApplyDensity = async (density: typeof prefs.density) => {
        try {
            await onPrefsUpdate({ density });
        } catch (error) {
            console.error('Failed to save density preference:', error);
        }
        if (onAppearanceChangeComplete) {
            setTimeout(() => {
                onAppearanceChangeComplete();
            }, 300);
        }
    };

    if (!shouldRender) return null;

    const sheetContent = (
        <>
            {/* Backdrop */}
            <div
                className={clsx(
                    'fixed inset-0 z-[1001] transition-opacity',
                    isEntering ? 'opacity-100' : 'opacity-0'
                )}
                style={{
                    background: isDarkMode ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.3)',
                    transitionDuration: '0.3s',
                    transitionTimingFunction: 'ease',
                }}
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Bottom Sheet */}
            <div
                ref={sheetRef}
                className={clsx(
                    'fixed left-0 right-0 z-[1002] transition-transform',
                    isEntering ? 'translate-y-0' : 'translate-y-full'
                )}
                style={{
                    bottom: 0,
                    background: isDarkMode ? '#1c1c1e' : '#ffffff',
                    borderTopLeftRadius: '20px',
                    borderTopRightRadius: '20px',
                    padding: '12px 16px calc(32px + env(safe-area-inset-bottom, 0px)) 16px',
                    maxHeight: '85vh',
                    overflowY: 'auto',
                    boxShadow: isDarkMode
                        ? '0 -4px 20px rgba(0, 0, 0, 0.3)'
                        : '0 -4px 20px rgba(0, 0, 0, 0.15)',
                    transitionDuration: '0.4s',
                    transitionTimingFunction: 'cubic-bezier(0.32, 0.72, 0, 1)',
                }}
                role="dialog"
                aria-modal="true"
                aria-label="Appearance settings"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Sheet Handle */}
                <div
                    ref={handleRef}
                    className="w-9 h-1.5 rounded-full mx-auto mb-5"
                    style={{
                        background: isDarkMode ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.2)',
                        opacity: 0.3,
                    }}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                />

                {/* Header with back button */}
                <div className="flex items-center gap-3 mb-6">
                    <BackButton onClick={onClose} className="-ml-2" />
                    <h2
                        className="text-xl font-semibold"
                        style={{ color: isDarkMode ? '#ffffff' : '#000000' }}
                    >
                        Appearance
                    </h2>
                </div>

                {/* Theme Section */}
                <div className="mb-6">
                    <h3
                        className="text-xs font-semibold uppercase tracking-wide mb-3 px-1"
                        style={{ color: '#8e8e93' }}
                    >
                        Theme
                    </h3>
                    <div
                        className="flex rounded-xl p-1 gap-1"
                        style={{ background: isDarkMode ? '#2c2c2e' : '#f2f2f7' }}
                    >
                        {themes.map(t => (
                            <button
                                key={t.value}
                                onClick={() => handleApplyTheme(t.value)}
                                className={clsx(
                                    "flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-medium transition-all",
                                    prefs.theme === t.value
                                        ? isDarkMode
                                            ? "bg-[#3a3a3c] text-white shadow-sm"
                                            : "bg-white text-black shadow-sm"
                                        : isDarkMode
                                            ? "text-[#8e8e93] hover:text-white"
                                            : "text-[#8e8e93] hover:text-black"
                                )}
                            >
                                <t.icon size={16} />
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Density Section */}
                <div>
                    <h3
                        className="text-xs font-semibold uppercase tracking-wide mb-3 px-1"
                        style={{ color: '#8e8e93' }}
                    >
                        Density
                    </h3>
                    <div
                        className="flex rounded-xl p-1 gap-1"
                        style={{ background: isDarkMode ? '#2c2c2e' : '#f2f2f7' }}
                    >
                        {densities.map(t => (
                            <button
                                key={t.value}
                                onClick={() => handleApplyDensity(t.value)}
                                className={clsx(
                                    "flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-medium transition-all",
                                    prefs.density === t.value
                                        ? isDarkMode
                                            ? "bg-[#3a3a3c] text-white shadow-sm"
                                            : "bg-white text-black shadow-sm"
                                        : isDarkMode
                                            ? "text-[#8e8e93] hover:text-white"
                                            : "text-[#8e8e93] hover:text-black"
                                )}
                            >
                                <t.icon size={16} />
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>

            </div>
        </>
    );

    if (typeof window === 'undefined') return null;
    return createPortal(sheetContent, document.body);
}

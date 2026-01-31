'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Download, Upload, CheckCircle, AlertCircle } from 'lucide-react';
import clsx from 'clsx';
import { exportAllData, importAllData, BackupData, getStorageSize } from '@/lib/storage/db';
import { BackButton } from '@/shared/components/layout/BackButton';

interface BackupRestoreSheetProps {
    isOpen: boolean;
    onClose: () => void;
    onImported?: () => void;
}

export function BackupRestoreSheet({ isOpen, onClose, onImported }: BackupRestoreSheetProps) {
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [isEntering, setIsEntering] = useState(false);
    const [shouldRender, setShouldRender] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [isImporting, setIsImporting] = useState(false);
    const [exportSuccess, setExportSuccess] = useState(false);
    const [importSuccess, setImportSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [storageSize, setStorageSize] = useState<string | null>(null);
    const sheetRef = useRef<HTMLDivElement>(null);
    const handleRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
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
            // Fetch storage size when opening
            getStorageSize().then(setStorageSize).catch(() => setStorageSize(null));
        } else if (shouldRender) {
            setIsEntering(false);
            setTimeout(() => {
                setShouldRender(false);
                // Reset states when closing
                setExportSuccess(false);
                setImportSuccess(false);
                setError(null);
                setStorageSize(null);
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

    const handleExport = useCallback(async () => {
        setIsExporting(true);
        setError(null);
        setExportSuccess(false);

        try {
            const data = await exportAllData();
            const jsonString = JSON.stringify(data, null, 2);
            const blob = new Blob([jsonString], { type: 'application/json' });
            const dateStr = new Date().toISOString().split('T')[0];
            const file = new File([blob], `ago-backup-${dateStr}.json`, { type: 'application/json' });

            let shareSucceeded = false;

            // Try Web Share API first (great for iOS)
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                try {
                    await navigator.share({
                        files: [file],
                        title: 'Ago Backup',
                        text: `Ago backup exported on ${dateStr}`,
                    });
                    shareSucceeded = true;
                    setExportSuccess(true);
                    setTimeout(() => {
                        setExportSuccess(false);
                    }, 2000);
                } catch (shareError: any) {
                    // User cancelled or share failed, fall through to download
                    if (shareError.name !== 'AbortError') {
                        console.error('Share failed:', shareError);
                    }
                }
            }

            // Fallback: trigger download
            if (!shareSucceeded) {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = file.name;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                setExportSuccess(true);
                setTimeout(() => {
                    setExportSuccess(false);
                }, 2000);
            }
        } catch (err: any) {
            console.error('Export failed:', err);
            setError(err.message || 'Failed to export backup');
        } finally {
            setIsExporting(false);
        }
    }, []);

    const handleImportClick = useCallback(() => {
        fileInputRef.current?.click();
    }, []);

    const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsImporting(true);
        setError(null);
        setImportSuccess(false);

        try {
            const text = await file.text();
            const data: BackupData = JSON.parse(text);

            // Validate backup structure
            if (!data.version || typeof data.version !== 'number') {
                throw new Error('Invalid backup file: missing or invalid version');
            }
            if (!Array.isArray(data.categories)) {
                throw new Error('Invalid backup file: missing or invalid categories');
            }
            if (!Array.isArray(data.items)) {
                throw new Error('Invalid backup file: missing or invalid items');
            }
            if (!Array.isArray(data.logs)) {
                throw new Error('Invalid backup file: missing or invalid logs');
            }

            // Show confirmation with counts
            const itemCount = data.items.length;
            const categoryCount = data.categories.length;
            const logCount = data.logs.length;

            const confirmMessage = `This backup contains:\n• ${itemCount} item${itemCount !== 1 ? 's' : ''}\n• ${categoryCount} categor${categoryCount !== 1 ? 'ies' : 'y'}\n• ${logCount} log entr${logCount !== 1 ? 'ies' : 'y'}\n\nThis will replace all current data. Continue?`;

            if (!confirm(confirmMessage)) {
                setIsImporting(false);
                // Reset file input
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
                return;
            }

            // Import the data
            await importAllData(data);
            setImportSuccess(true);

            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }

            // Call onImported callback and close after a delay
            setTimeout(() => {
                if (onImported) {
                    onImported();
                }
                onClose();
                // Reload to refresh the UI
                window.location.reload();
            }, 1500);
        } catch (err: any) {
            console.error('Import failed:', err);
            setError(err.message || 'Failed to import backup');
            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        } finally {
            setIsImporting(false);
        }
    }, [onImported, onClose]);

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
                aria-label="Backup & Restore"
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

                {/* Header with back button and storage size */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <BackButton onClick={onClose} className="-ml-2" />
                        <h2
                            className="text-xl font-semibold"
                            style={{ color: isDarkMode ? '#ffffff' : '#000000' }}
                        >
                            Backup & Restore
                        </h2>
                    </div>
                    {storageSize && (
                        <span
                            className="text-xs font-medium"
                            style={{ color: '#8e8e93' }}
                        >
                            {storageSize}
                        </span>
                    )}
                </div>

                {/* Error message */}
                {error && (
                    <div
                        className="mb-4 p-3 rounded-xl flex items-center gap-2"
                        style={{
                            background: isDarkMode ? 'rgba(239, 68, 68, 0.15)' : 'rgba(239, 68, 68, 0.1)',
                        }}
                    >
                        <AlertCircle size={20} className="text-red-500 flex-shrink-0" />
                        <p className="text-sm text-red-500">{error}</p>
                    </div>
                )}

                {/* Success messages */}
                {exportSuccess && (
                    <div
                        className="mb-4 p-3 rounded-xl flex items-center gap-2"
                        style={{
                            background: isDarkMode ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.1)',
                        }}
                    >
                        <CheckCircle size={20} className="text-green-500 flex-shrink-0" />
                        <p className="text-sm text-green-500">Backup exported successfully!</p>
                    </div>
                )}

                {importSuccess && (
                    <div
                        className="mb-4 p-3 rounded-xl flex items-center gap-2"
                        style={{
                            background: isDarkMode ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.1)',
                        }}
                    >
                        <CheckCircle size={20} className="text-green-500 flex-shrink-0" />
                        <p className="text-sm text-green-500">Backup imported successfully!</p>
                    </div>
                )}

                {/* Action buttons */}
                <div className="space-y-3">
                    {/* Export button */}
                    <button
                        onClick={handleExport}
                        disabled={isExporting || isImporting}
                        className={clsx(
                            'w-full py-4 px-5 rounded-xl flex items-center justify-center gap-3 transition-all',
                            'disabled:opacity-50 disabled:cursor-not-allowed'
                        )}
                        style={{
                            background: isDarkMode ? '#2c2c2e' : '#f2f2f7',
                            color: isDarkMode ? '#ffffff' : '#000000',
                        }}
                    >
                        {isExporting ? (
                            <>
                                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                <span className="text-base font-medium">Exporting...</span>
                            </>
                        ) : (
                            <>
                                <Download size={20} />
                                <span className="text-base font-medium">Export Backup</span>
                            </>
                        )}
                    </button>

                    {/* Import button */}
                    <button
                        onClick={handleImportClick}
                        disabled={isExporting || isImporting}
                        className={clsx(
                            'w-full py-4 px-5 rounded-xl flex items-center justify-center gap-3 transition-all',
                            'disabled:opacity-50 disabled:cursor-not-allowed'
                        )}
                        style={{
                            background: isDarkMode ? '#2c2c2e' : '#f2f2f7',
                            color: isDarkMode ? '#ffffff' : '#000000',
                        }}
                    >
                        {isImporting ? (
                            <>
                                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                <span className="text-base font-medium">Importing...</span>
                            </>
                        ) : (
                            <>
                                <Upload size={20} />
                                <span className="text-base font-medium">Import Backup</span>
                            </>
                        )}
                    </button>

                    {/* Hidden file input */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".json,application/json"
                        onChange={handleFileChange}
                        className="hidden"
                        aria-label="Import backup file"
                    />
                </div>

                {/* Info text */}
                <p
                    className="mt-6 text-sm text-center"
                    style={{ color: '#8e8e93' }}
                >
                    Export creates a backup file with all your data, including photos. Import replaces all current data with the backup.
                </p>
            </div>
        </>
    );

    if (typeof window === 'undefined') return null;
    return createPortal(sheetContent, document.body);
}

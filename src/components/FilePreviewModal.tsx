'use client';

import { useState, useEffect, useRef } from 'react';
import clsx from 'clsx';
import { TaskFile } from '@/lib/types';

interface FilePreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    file: TaskFile | null;
}

// Helper to detect iOS PWA
const isIOSPWA = (): boolean => {
    if (typeof window === 'undefined') return false;
    return (
        (window.navigator as any).standalone === true ||
        window.matchMedia('(display-mode: standalone)').matches
    );
};

// Helper to convert base64 to Blob
const base64ToBlob = (base64: string, type: string): Blob => {
    const byteString = atob(base64.split(',')[1]);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    
    for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
    }
    
    return new Blob([ab], { type });
};

// Helper to format file size
const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};

// Get file icon based on type
const getFileIcon = (type: string) => {
    if (type === 'application/pdf') {
        return (
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
            </svg>
        );
    }
    if (type.includes('word') || type.includes('document')) {
        return (
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
            </svg>
        );
    }
    if (type.includes('excel') || type.includes('spreadsheet')) {
        return (
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <line x1="10" y1="9" x2="8" y2="9" />
            </svg>
        );
    }
    if (type.startsWith('image/')) {
        return (
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
            </svg>
        );
    }
    // Generic file icon
    return (
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
        </svg>
    );
};

export function FilePreviewModal({ isOpen, onClose, file }: FilePreviewModalProps) {
    const [isAnimating, setIsAnimating] = useState(false);
    const [shouldRender, setShouldRender] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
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
            setIsFullscreen(false);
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
                if (isFullscreen) {
                    setIsFullscreen(false);
                } else {
                    onClose();
                }
            }
        };
        window.addEventListener('keydown', handleEscape);
        return () => window.removeEventListener('keydown', handleEscape);
    }, [isOpen, onClose, isFullscreen]);

    if (!shouldRender || !file) return null;

    const handleShare = async () => {
        try {
            const blob = base64ToBlob(file.data, file.type);
            const fileObj = new File([blob], file.name, { type: file.type });
            
            if ('share' in navigator && navigator.share && navigator.canShare({ files: [fileObj] })) {
                await navigator.share({
                    files: [fileObj],
                    title: file.name,
                });
            } else {
                // Fallback: try download instead
                handleDownload();
            }
        } catch (error) {
            console.error('Error sharing file:', error);
        }
    };

    const handleDownload = () => {
        try {
            const blob = base64ToBlob(file.data, file.type);
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = file.name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error downloading file:', error);
        }
    };

    const handleBackdropClick = () => {
        onClose();
    };

    const canPreview = file.type.startsWith('image/') || file.type === 'application/pdf';
    const isImage = file.type.startsWith('image/');
    const isPDF = file.type === 'application/pdf';
    const iosPWA = isIOSPWA();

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

            {/* Modal */}
            <div
                ref={modalRef}
                className={clsx(
                    "relative w-full max-h-[85%] bg-white dark:bg-[#2C2C2E] flex flex-col transition-all duration-300 ease-out overflow-hidden",
                    isAnimating ? "translate-y-0" : "translate-y-full"
                )}
                style={{
                    borderRadius: '24px 24px 0 0',
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Drag Handle */}
                <div className="flex justify-center pt-3 pb-2">
                    <div
                        className="rounded-full bg-[rgba(0,0,0,0.2)] dark:bg-[rgba(255,255,255,0.3)]"
                        style={{
                            width: '36px',
                            height: '5px'
                        }}
                    />
                </div>

                {/* Header */}
                <div className="flex items-center justify-between px-5 pb-4 border-b border-[rgba(0,0,0,0.1)] dark:border-[rgba(255,255,255,0.1)]">
                    <div className="flex-1 min-w-0 pr-4">
                        <h3
                            className="text-black dark:text-white truncate"
                            style={{
                                fontSize: '18px',
                                fontWeight: 600
                            }}
                        >
                            {file.name}
                        </h3>
                        <p
                            className="text-[rgba(0,0,0,0.5)] dark:text-[rgba(255,255,255,0.5)]"
                            style={{
                                fontSize: '13px',
                                marginTop: '2px'
                            }}
                        >
                            {formatFileSize(file.size)}
                        </p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                        {/* Share Button */}
                        {'share' in navigator && (
                            <button
                                onClick={handleShare}
                                className="flex items-center justify-center min-w-[44px] min-h-[44px] bg-[rgba(0,0,0,0.05)] dark:bg-[rgba(255,255,255,0.1)] hover:opacity-80 transition-opacity rounded-full"
                                aria-label="Share file"
                            >
                                <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="text-[rgba(0,0,0,0.6)] dark:text-[rgba(255,255,255,0.8)]"
                                >
                                    <circle cx="18" cy="5" r="3" />
                                    <circle cx="6" cy="12" r="3" />
                                    <circle cx="18" cy="19" r="3" />
                                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                                </svg>
                            </button>
                        )}
                        
                        {/* Download/Open Button */}
                        <button
                            onClick={handleDownload}
                            className="flex items-center justify-center min-w-[44px] min-h-[44px] bg-[rgba(0,0,0,0.05)] dark:bg-[rgba(255,255,255,0.1)] hover:opacity-80 transition-opacity rounded-full"
                            aria-label={iosPWA ? "Open file" : "Download file"}
                        >
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="text-[rgba(0,0,0,0.6)] dark:text-[rgba(255,255,255,0.8)]"
                            >
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="7 10 12 15 17 10" />
                                <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                        </button>
                        
                        {/* Close Button */}
                        <button
                            onClick={onClose}
                            className="flex items-center justify-center min-w-[44px] min-h-[44px] bg-[rgba(0,0,0,0.05)] dark:bg-[rgba(255,255,255,0.1)] hover:opacity-80 transition-opacity rounded-full"
                            aria-label="Close"
                        >
                            <svg
                                width="20"
                                height="20"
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
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto px-5 py-4">
                    {canPreview ? (
                        <div className="w-full">
                            {isImage ? (
                                <img
                                    src={file.data}
                                    alt={file.name}
                                    onClick={() => setIsFullscreen(true)}
                                    className="w-full h-auto rounded-lg cursor-pointer"
                                    style={{ maxHeight: '60vh', objectFit: 'contain' }}
                                />
                            ) : isPDF ? (
                                <iframe
                                    src={file.data}
                                    className="w-full rounded-lg"
                                    style={{ minHeight: '400px', height: '60vh' }}
                                    title={file.name}
                                />
                            ) : null}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-12">
                            <div
                                className="text-[rgba(0,0,0,0.4)] dark:text-[rgba(255,255,255,0.4)] mb-4"
                            >
                                {getFileIcon(file.type)}
                            </div>
                            <p
                                className="text-[rgba(0,0,0,0.6)] dark:text-[rgba(255,255,255,0.6)]"
                                style={{
                                    fontSize: '15px',
                                    textAlign: 'center'
                                }}
                            >
                                Preview not available for this file type
                            </p>
                            <p
                                className="text-[rgba(0,0,0,0.4)] dark:text-[rgba(255,255,255,0.4)] mt-2"
                                style={{
                                    fontSize: '13px',
                                    textAlign: 'center'
                                }}
                            >
                                Use Share or Download to access the file
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Fullscreen Overlay - Only for images */}
            {isFullscreen && isImage && (
                <div
                    className="fixed inset-0 z-[200] flex items-center justify-center bg-black transition-opacity duration-300"
                    onClick={() => setIsFullscreen(false)}
                    style={{
                        paddingTop: 'env(safe-area-inset-top, 0px)',
                        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
                        paddingLeft: 'env(safe-area-inset-left, 0px)',
                        paddingRight: 'env(safe-area-inset-right, 0px)'
                    }}
                >
                    {/* Close Button */}
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsFullscreen(false);
                        }}
                        className="absolute top-4 right-4 flex items-center justify-center min-w-[44px] min-h-[44px] bg-[rgba(255,255,255,0.2)] hover:bg-[rgba(255,255,255,0.3)] transition-opacity rounded-full z-10"
                        style={{
                            top: 'calc(env(safe-area-inset-top, 0px) + 16px)',
                            right: 'calc(env(safe-area-inset-right, 0px) + 16px)'
                        }}
                        aria-label="Close fullscreen"
                    >
                        <svg
                            width="20"
                            height="20"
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

                    {/* Fullscreen Image */}
                    <img
                        src={file.data}
                        alt={file.name}
                        className="max-w-full max-h-full object-contain"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            maxWidth: '100%',
                            maxHeight: '100%'
                        }}
                    />
                </div>
            )}
        </div>
    );
}

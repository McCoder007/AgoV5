'use client';

import { useState, useEffect, useRef } from 'react';
import clsx from 'clsx';
import { Mic } from 'lucide-react';
import { TaskFile } from '@/lib/types';

interface EditNotesModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialText?: string;
    onSave: (text: string) => Promise<void>;
    onShowToast: (message: string) => void;
    photos?: string[];
    onAddPhotosAndFiles: () => void;
    onRemovePhoto: (index: number) => Promise<void>;
    files?: TaskFile[];
    onRemoveFile: (fileId: string) => Promise<void>;
    onPhotoPreview?: (photo: string, index: number) => void;
    onFilePreview?: (file: TaskFile) => void;
}

export function EditNotesModal({ isOpen, onClose, initialText = '', onSave, onShowToast, photos = [], onAddPhotosAndFiles, onRemovePhoto, files = [], onRemoveFile, onPhotoPreview, onFilePreview }: EditNotesModalProps) {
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

    const handleAddPhotosAndFiles = () => {
        onClose(); // Close this modal first
        onAddPhotosAndFiles(); // Then open the combined file picker
    };

    const handleVoiceNote = () => {
        onShowToast('Coming soon');
    };

    // Format file size
    const formatFileSize = (bytes: number): string => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    // Get file icon based on type
    const getFileIcon = (type: string) => {
        if (type === 'application/pdf') {
            return (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="#DC2626" stroke="none">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                </svg>
            );
        }
        if (type.includes('word') || type.includes('document')) {
            return (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="#2B579A" stroke="none">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                </svg>
            );
        }
        if (type.includes('excel') || type.includes('spreadsheet')) {
            return (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="#217346" stroke="none">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                </svg>
            );
        }
        if (type.startsWith('image/')) {
            return (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                </svg>
            );
        }
        return (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
            </svg>
        );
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
                        Edit Details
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
                        <div className="flex items-center justify-between" style={{ marginBottom: '8px' }}>
                            <label
                                htmlFor="note-textarea"
                                className="block text-[rgba(0,0,0,0.5)] dark:text-[rgba(255,255,255,0.6)]"
                                style={{
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px'
                                }}
                            >
                                Note
                            </label>
                            <button
                                onClick={handleVoiceNote}
                                className="flex items-center justify-center transition-all active:scale-95"
                                style={{
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '50%',
                                    backgroundColor: '#007AFF',
                                    border: 'none',
                                    cursor: 'pointer'
                                }}
                                onMouseDown={(e) => {
                                    e.currentTarget.style.backgroundColor = '#0051D5';
                                }}
                                onMouseUp={(e) => {
                                    e.currentTarget.style.backgroundColor = '#007AFF';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = '#007AFF';
                                }}
                                aria-label="Record voice note"
                            >
                                <Mic size={16} color="#fff" />
                            </button>
                        </div>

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
                                    onClick={() => onPhotoPreview?.(photo, index)}
                                    className="relative bg-[rgba(255,255,255,0.1)] dark:bg-[rgba(255,255,255,0.1)] cursor-pointer"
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
                                    {/* Remove Button Overlay - 44x44px touch target */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onRemovePhoto(index);
                                        }}
                                        className="absolute flex items-center justify-center hover:opacity-80 transition-opacity"
                                        style={{
                                            top: '0',
                                            right: '0',
                                            width: '44px',
                                            height: '44px',
                                            borderRadius: '0 8px 0 8px',
                                            backgroundColor: 'rgba(0, 0, 0, 0.7)',
                                            padding: '10px'
                                        }}
                                        aria-label="Remove photo"
                                    >
                                        <svg
                                            width="16"
                                            height="16"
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
                                    onClick={handleAddPhotosAndFiles}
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

                    {/* Files Section */}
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
                            Files
                        </label>

                        {/* Files List */}
                        <div className="space-y-2">
                            {files.map((file) => (
                                <div
                                    key={file.id}
                                    onClick={() => onFilePreview?.(file)}
                                    className="flex items-center gap-3 p-3 rounded-xl bg-[rgba(0,0,0,0.03)] dark:bg-[rgba(255,255,255,0.05)] border border-[rgba(0,0,0,0.08)] dark:border-[rgba(255,255,255,0.1)] cursor-pointer"
                                >
                                    <div className="flex-shrink-0">
                                        {getFileIcon(file.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div
                                            className="text-[rgba(0,0,0,0.85)] dark:text-[rgba(255,255,255,0.85)] truncate"
                                            style={{
                                                fontSize: '15px',
                                                fontWeight: 500
                                            }}
                                        >
                                            {file.name}
                                        </div>
                                        <div
                                            className="text-[rgba(0,0,0,0.5)] dark:text-[rgba(255,255,255,0.5)]"
                                            style={{
                                                fontSize: '13px',
                                                marginTop: '2px'
                                            }}
                                        >
                                            {formatFileSize(file.size)}
                                        </div>
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onRemoveFile(file.id);
                                        }}
                                        className="flex items-center justify-center min-w-[44px] min-h-[44px] bg-[rgba(255,0,0,0.1)] hover:opacity-80 transition-opacity rounded-full flex-shrink-0"
                                        aria-label="Remove file"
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
                                            className="text-red-500"
                                        >
                                            <line x1="18" y1="6" x2="6" y2="18" />
                                            <line x1="6" y1="6" x2="18" y2="18" />
                                        </svg>
                                    </button>
                                </div>
                            ))}

                            {/* Add File Button - only show if under limit */}
                            {files.length < 3 && (
                                <button
                                    onClick={handleAddPhotosAndFiles}
                                    className="w-full flex items-center justify-center gap-2 transition-opacity hover:opacity-80 bg-[rgba(0,0,0,0.03)] dark:bg-[rgba(255,255,255,0.05)] border border-dashed border-[rgba(0,0,0,0.15)] dark:border-[rgba(255,255,255,0.2)]"
                                    style={{
                                        padding: '12px',
                                        borderRadius: '8px'
                                    }}
                                >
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
                                        <line x1="12" y1="5" x2="12" y2="19" />
                                        <line x1="5" y1="12" x2="19" y2="12" />
                                    </svg>
                                    <span
                                        style={{
                                            fontSize: '14px',
                                            fontWeight: 500,
                                            color: '#0A84FF'
                                        }}
                                    >
                                        Add File
                                    </span>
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

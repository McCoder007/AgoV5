'use client';

import { useState, useEffect, useRef } from 'react';
import clsx from 'clsx';
import { Mic, Square, Loader2 } from 'lucide-react';
import { TaskFile } from '@/lib/types';
import { PhotosGrid, FilesList } from '@/components/attachments';
import { useVoiceRecorder, MAX_DURATION_SECONDS } from '@/hooks/useVoiceRecorder';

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
    const autoProcessingRef = useRef(false);
    
    // Voice recording
    const { state: recordingState, error: recordingError, elapsedSeconds, startRecording, stopRecording, processRecording, clearError } = useVoiceRecorder();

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

    // Show toast on recording error
    useEffect(() => {
        if (recordingError) {
            onShowToast(recordingError);
            clearError();
        }
    }, [recordingError, onShowToast, clearError]);

    // Stop recording when modal closes
    useEffect(() => {
        if (!isOpen && recordingState === 'recording') {
            stopRecording();
        }
    }, [isOpen, recordingState, stopRecording]);

    // Auto-process recording when it reaches the time limit
    useEffect(() => {
        if (recordingState === 'recording' && elapsedSeconds >= MAX_DURATION_SECONDS && !autoProcessingRef.current) {
            autoProcessingRef.current = true;
            // Auto-stop and process when limit is reached
            const handleAutoStop = async () => {
                const blob = await stopRecording();
                if (blob) {
                    const result = await processRecording(blob);
                    if (result?.bullets) {
                        setNoteText(prev => {
                            if (!prev.trim()) return result.bullets;
                            return prev.trim() + '\n\n' + result.bullets;
                        });
                    }
                }
                autoProcessingRef.current = false;
            };
            handleAutoStop();
        }
        // Reset flag when recording state changes back to idle
        if (recordingState === 'idle') {
            autoProcessingRef.current = false;
        }
    }, [recordingState, elapsedSeconds, stopRecording, processRecording]);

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

    const handleVoiceNote = async () => {
        if (recordingState === 'idle') {
            // Start recording
            await startRecording();
        } else if (recordingState === 'recording') {
            // Stop recording and get blob
            const blob = await stopRecording();
            if (blob) {
                // Process the recording
                const result = await processRecording(blob);
                if (result?.bullets) {
                    // Append bullets to existing note text
                    setNoteText(prev => {
                        if (!prev.trim()) return result.bullets;
                        return prev.trim() + '\n\n' + result.bullets;
                    });
                }
            }
        }
        // If processing, do nothing (button is disabled)
    };

    // Format time as M:SS
    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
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
                            <div className="flex items-center gap-2">
                                {recordingState === 'recording' && (
                                    <span
                                        className="text-[rgba(0,0,0,0.5)] dark:text-[rgba(255,255,255,0.6)]"
                                        style={{
                                            fontSize: '13px',
                                            fontWeight: 500,
                                            letterSpacing: '0.5px'
                                        }}
                                    >
                                        {formatTime(elapsedSeconds)} / {formatTime(MAX_DURATION_SECONDS)}
                                    </span>
                                )}
                                <button
                                onClick={handleVoiceNote}
                                disabled={recordingState === 'processing'}
                                className={clsx(
                                    "flex items-center justify-center transition-all",
                                    recordingState === 'processing' 
                                        ? "opacity-70 cursor-not-allowed" 
                                        : "active:scale-95 cursor-pointer",
                                    recordingState === 'recording' && "animate-pulse"
                                )}
                                style={{
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '50%',
                                    backgroundColor: recordingState === 'recording' 
                                        ? '#FF3B30' 
                                        : recordingState === 'processing'
                                            ? '#8E8E93'
                                            : '#007AFF',
                                    border: 'none',
                                }}
                                aria-label={
                                    recordingState === 'recording' 
                                        ? "Stop recording" 
                                        : recordingState === 'processing'
                                            ? "Processing..."
                                            : "Record voice note"
                                }
                            >
                                {recordingState === 'recording' ? (
                                    <Square size={14} color="#fff" fill="#fff" />
                                ) : recordingState === 'processing' ? (
                                    <Loader2 size={16} color="#fff" className="animate-spin" />
                                ) : (
                                    <Mic size={16} color="#fff" />
                                )}
                            </button>
                            </div>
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
                    <PhotosGrid
                        photos={photos}
                        onRemove={onRemovePhoto}
                        onAdd={handleAddPhotosAndFiles}
                        onPreview={onPhotoPreview}
                        maxPhotos={6}
                    />

                    {/* Files Section */}
                    <FilesList
                        files={files}
                        onRemove={onRemoveFile}
                        onAdd={handleAddPhotosAndFiles}
                        onPreview={onFilePreview}
                        maxFiles={3}
                    />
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

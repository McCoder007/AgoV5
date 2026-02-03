'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import clsx from 'clsx';
import { VoiceNoteButton } from '@/features/attachments/components/VoiceNoteButton';
import { BackButton } from '@/shared/components/layout/BackButton';
import { TaskFile } from '@/lib/types';

const DRAFT_STORAGE_KEY = 'ago-new-item-draft';

interface ItemDraft {
  title: string;
  categoryId: string;
  noteText?: string;
  pendingPhotos?: string[];
  pendingFiles?: TaskFile[];
}

const getDraft = (): ItemDraft | null => {
  if (typeof window === 'undefined') return null;
  try {
    const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (e) {
    console.error('Failed to load draft:', e);
    return null;
  }
};

const saveDraft = (draft: ItemDraft) => {
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch (e) {
    console.error('Failed to save draft:', e);
  }
};

export default function NewItemNotesPage() {
    const router = useRouter();
    const [noteText, setNoteText] = useState('');
    const [voiceError, setVoiceError] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isBusy, setIsBusy] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const hasUnsavedChanges = useRef(false);
    const initialTextRef = useRef<string>('');
    const voiceErrorTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Load initial text from draft
    useEffect(() => {
        const draft = getDraft();
        if (draft) {
            const initialText = draft.noteText || '';
            setNoteText(initialText);
            initialTextRef.current = initialText;
            hasUnsavedChanges.current = false;
        }
    }, []);

    // Auto-save to draft on text change
    useEffect(() => {
        const timer = setTimeout(() => {
            const draft = getDraft();
            if (draft) {
                const updatedDraft = {
                    ...draft,
                    noteText: noteText || undefined
                };
                saveDraft(updatedDraft);
                hasUnsavedChanges.current = noteText !== initialTextRef.current;
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [noteText]);

    // Auto-save on unmount (safety net)
    useEffect(() => {
        return () => {
            const draft = getDraft();
            if (draft && noteText !== initialTextRef.current) {
                const updatedDraft = {
                    ...draft,
                    noteText: noteText || undefined
                };
                saveDraft(updatedDraft);
            }
        };
    }, []);

    const handleBack = () => {
        // Navigate to home page instead of using router.back() to prevent flash
        // The home page will check for draft and keep modal open
        router.push('/');
    };

    const handleTranscribed = (bullets: string) => {
        setNoteText(prev => {
            if (!prev.trim()) return bullets;
            return prev.trim() + '\n\n' + bullets;
        });
    };

    const handleVoiceError = (message: string) => {
        if (message.includes('speech') || message.includes('detected')) {
            if (voiceErrorTimeoutRef.current) {
                clearTimeout(voiceErrorTimeoutRef.current);
                voiceErrorTimeoutRef.current = null;
            }
            setVoiceError('No speech detected');
            voiceErrorTimeoutRef.current = setTimeout(() => {
                setVoiceError(null);
                voiceErrorTimeoutRef.current = null;
            }, 3000);
        }
    };

    // Clear voice error timeout on unmount
    useEffect(() => {
        return () => {
            if (voiceErrorTimeoutRef.current) {
                clearTimeout(voiceErrorTimeoutRef.current);
            }
        };
    }, []);

    return (
        <div className="flex flex-col min-h-[100dvh] bg-white dark:bg-black">
            {/* Status Bar Spacer */}
            <div style={{ height: '54px' }} />

            {/* Navigation Bar - three-column grid keeps title centered */}
            <div
                className={clsx(
                    "grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-5 bg-white dark:bg-black border-b border-[rgba(0,0,0,0.1)] dark:border-[rgba(255,255,255,0.1)]",
                    isProcessing && "processing"
                )}
                style={{
                    minHeight: '44px',
                    paddingTop: '10px',
                    paddingBottom: '12px'
                }}
            >
                <div className="flex justify-start min-w-0">
                    <BackButton onClick={handleBack} />
                </div>
                <div className="flex flex-col items-center justify-center min-w-0">
                    <h1
                        className="header-title text-black dark:text-white"
                        style={{
                            fontSize: '17px',
                            fontWeight: 600,
                        }}
                    >
                        Notes
                    </h1>
                    {voiceError && (
                        <span className="text-xs font-medium text-red-500 mt-0.5">
                            {voiceError}
                        </span>
                    )}
                </div>
                <div className="status-text-container justify-self-end">
                    <VoiceNoteButton
                        onTranscribed={handleTranscribed}
                        onError={handleVoiceError}
                        onProcessingChange={setIsProcessing}
                        onBusyChange={setIsBusy}
                        errorDisplay="parent"
                        disabled={false}
                    />
                </div>
            </div>

            {/* Text Area - hidden while recording, processing, or showing error */}
            {!isBusy && !voiceError ? (
                <textarea
                    ref={textareaRef}
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Add notes..."
                    className="flex-1 w-full bg-transparent text-black dark:text-white outline-none resize-none placeholder:text-[#8e8e93]"
                    style={{
                        padding: '20px',
                        fontSize: '17px',
                        lineHeight: '1.5',
                        border: 'none'
                    }}
                />
            ) : (
                <div className="flex-1 w-full" style={{ padding: '20px', fontSize: '17px', lineHeight: '1.5', minHeight: 0 }} aria-hidden />
            )}
        </div>
    );
}

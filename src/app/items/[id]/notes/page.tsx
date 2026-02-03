'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import clsx from 'clsx';
import { useDataContext } from '@/contexts/DataContext';
import { itemsRepo } from '@/lib/storage/itemsRepo';
import { VoiceNoteButton } from '@/features/attachments/components/VoiceNoteButton';
import { BackButton } from '@/shared/components/layout/BackButton';
import { useItemTransition } from '@/app/items/ItemTransitionContext';

export default function NotesEditorPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const itemTransition = useItemTransition();
    const { items, reloadItems } = useDataContext();

    const [noteText, setNoteText] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [voiceError, setVoiceError] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isBusy, setIsBusy] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const hasUnsavedChanges = useRef(false);
    const initialTextRef = useRef<string>('');
    const voiceErrorTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const item = items.find(i => i.id === id);

    // Load initial text
    useEffect(() => {
        if (item) {
            const initialText = item.notes?.text || '';
            setNoteText(initialText);
            initialTextRef.current = initialText;
            hasUnsavedChanges.current = false;
        }
    }, [item]);

    // Auto-save on unmount (safety net)
    useEffect(() => {
        return () => {
            // Only save if there are unsaved changes and we're not already saving
            if (hasUnsavedChanges.current && !isSaving && item) {
                const currentText = noteText;
                const trimmedText = currentText.trim() || undefined;
                if (trimmedText !== initialTextRef.current) {
                    // Fire and forget - we're unmounting
                    itemsRepo.update(id, {
                        notes: {
                            ...item.notes,
                            text: trimmedText
                        }
                    }).catch(console.error);
                }
            }
        };
    }, []);

    // Track changes
    useEffect(() => {
        if (item) {
            hasUnsavedChanges.current = noteText !== initialTextRef.current;
        }
    }, [noteText, item]);

    const saveNote = async () => {
        if (!item || isSaving) return;

        // Only save if there are changes
        if (noteText === initialTextRef.current) {
            return;
        }

        setIsSaving(true);
        try {
            await itemsRepo.update(id, {
                notes: {
                    ...item.notes,
                    text: noteText.trim() || undefined
                }
            });
            initialTextRef.current = noteText;
            hasUnsavedChanges.current = false;
            reloadItems();
        } catch (error) {
            console.error('Error saving note:', error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleBack = async () => {
        if (hasUnsavedChanges.current && noteText !== initialTextRef.current) {
            await saveNote();
        }
        itemTransition?.startExitTransition() ?? router.back();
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

    if (!item) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-white dark:bg-black text-gray-400">
                <div className="animate-pulse">Loading...</div>
            </div>
        );
    }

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
                        disabled={isSaving}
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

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
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const hasUnsavedChanges = useRef(false);
    const initialTextRef = useRef<string>('');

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
            setVoiceError('No speech detected');
            setTimeout(() => setVoiceError(null), 3000);
        }
    };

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

            {/* Navigation Bar */}
            <div
                className={clsx(
                    "flex items-center justify-between px-5 relative bg-white dark:bg-black border-b border-[rgba(0,0,0,0.1)] dark:border-[rgba(255,255,255,0.1)]",
                    isProcessing && "processing"
                )}
                style={{
                    minHeight: '44px',
                    paddingTop: '10px',
                    paddingBottom: '12px'
                }}
            >
                <BackButton onClick={handleBack} />
                <div className="flex flex-col items-center" style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>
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
                <div className="status-text-container">
                    <VoiceNoteButton
                        onTranscribed={handleTranscribed}
                        onError={handleVoiceError}
                        onProcessingChange={setIsProcessing}
                        disabled={isSaving}
                    />
                </div>
            </div>

            {/* Text Area */}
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
        </div>
    );
}

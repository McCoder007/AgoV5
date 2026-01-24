'use client';

import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { Mic, Square, Loader2 } from 'lucide-react';
import { useVoiceRecorder, MAX_DURATION_SECONDS } from '@/hooks/useVoiceRecorder';

const PROCESSING_MESSAGES = [
    'Uploading audio...',
    'Transcribing speech...',
    'Summarizing key points...',
    'Finalizing...',
];

interface VoiceNoteButtonProps {
    onTranscribed: (bullets: string) => void;
    onError?: (message: string) => void;
    onProcessingChange?: (isProcessing: boolean) => void;
    disabled?: boolean;
    compact?: boolean;
}

export function VoiceNoteButton({ onTranscribed, onError, onProcessingChange, disabled = false, compact = false }: VoiceNoteButtonProps) {
    const { state: recordingState, error: recordingError, elapsedSeconds, startRecording, stopRecording, processRecording, clearError } = useVoiceRecorder();
    const autoProcessingRef = useRef(false);
    const recordingStateRef = useRef(recordingState);
    const [processingMessageIndex, setProcessingMessageIndex] = useState(0);

    // Show toast on recording error
    useEffect(() => {
        if (recordingError && onError) {
            onError(recordingError);
            clearError();
        }
    }, [recordingError, onError, clearError]);

    // Keep ref in sync with state
    useEffect(() => {
        recordingStateRef.current = recordingState;
    }, [recordingState]);

    // Notify parent of processing state changes
    useEffect(() => {
        onProcessingChange?.(recordingState === 'processing');
    }, [recordingState, onProcessingChange]);

    // Stop recording when disabled
    useEffect(() => {
        if (disabled && recordingState === 'recording') {
            stopRecording();
        }
    }, [disabled, recordingState, stopRecording]);

    // Stop recording on unmount
    useEffect(() => {
        return () => {
            if (recordingStateRef.current === 'recording') {
                stopRecording();
            }
        };
    }, [stopRecording]);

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
                        onTranscribed(result.bullets);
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
    }, [recordingState, elapsedSeconds, stopRecording, processRecording, onTranscribed]);

    // Cycle through processing messages every 2 seconds (synced with shimmer animation)
    useEffect(() => {
        if (recordingState === 'processing') {
            const interval = setInterval(() => {
                setProcessingMessageIndex((prev) => (prev + 1) % PROCESSING_MESSAGES.length);
            }, 2000);

            return () => {
                clearInterval(interval);
                setProcessingMessageIndex(0);
            };
        }
    }, [recordingState]);

    const handleVoiceNote = async () => {
        if (disabled || recordingState === 'processing') return;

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
                    onTranscribed(result.bullets);
                }
            }
        }
    };

    // Format time as M:SS
    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const buttonSize = compact ? 32 : 44;
    const iconSize = compact ? 14 : 16;
    const stopIconSize = compact ? 10 : 14;

    return (
        <div className="flex items-center gap-2">
            {!compact && recordingState === 'recording' && (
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
            {!compact && recordingState === 'processing' && (
                <span className="shimmer-text">
                    {PROCESSING_MESSAGES[processingMessageIndex]}
                </span>
            )}
            <button
                type="button"
                onClick={handleVoiceNote}
                disabled={disabled || recordingState === 'processing'}
                className={clsx(
                    "flex items-center justify-center transition-all",
                    (disabled || recordingState === 'processing')
                        ? "opacity-70 cursor-not-allowed"
                        : "active:scale-95 cursor-pointer",
                    recordingState === 'recording' && "animate-pulse"
                )}
                style={{
                    width: `${buttonSize}px`,
                    height: `${buttonSize}px`,
                    borderRadius: `${buttonSize / 2}px`,
                    backgroundColor: recordingState === 'recording'
                        ? '#FF3B30'
                        : recordingState === 'processing'
                            ? '#8E8E93'
                            : 'rgba(118, 118, 128, 0.24)',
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
                    <Square size={stopIconSize} color="#fff" fill="#fff" />
                ) : recordingState === 'processing' ? (
                    <Loader2 size={iconSize} color="#fff" className="animate-spin" />
                ) : (
                    <Mic size={iconSize} color="#3B82F6" />
                )}
            </button>
        </div>
    );
}

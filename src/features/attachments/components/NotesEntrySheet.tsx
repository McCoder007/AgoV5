'use client';

import { useState, useEffect, useRef } from 'react';
import clsx from 'clsx';
import { ChevronLeft } from 'lucide-react';
import { VoiceNoteButton } from '@/features/attachments/components/VoiceNoteButton';

interface NotesEntrySheetProps {
  isOpen: boolean;
  onClose: () => void;
  initialText?: string;
  /** When provided, called on every text change so parent keeps draft in sync when user goes back. */
  onTextChange?: (text: string) => void;
}

export function NotesEntrySheet({
  isOpen,
  onClose,
  initialText = '',
  onTextChange,
}: NotesEntrySheetProps) {
  const [noteText, setNoteText] = useState(initialText);
  const [isAnimating, setIsAnimating] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const voiceErrorTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let animationTimer: ReturnType<typeof setTimeout>;
    let focusTimer: ReturnType<typeof setTimeout>;
    let closeTimer: ReturnType<typeof setTimeout>;

    if (isOpen) {
      setShouldRender(true);
      setNoteText(initialText);
      animationTimer = setTimeout(() => {
        setIsAnimating(true);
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

  useEffect(() => {
    return () => {
      if (voiceErrorTimeoutRef.current) clearTimeout(voiceErrorTimeoutRef.current);
    };
  }, []);

  if (!shouldRender) return null;

  const handleTranscribed = (bullets: string) => {
    const next = !noteText.trim() ? bullets : noteText.trim() + '\n\n' + bullets;
    setNoteText(next);
    onTextChange?.(next);
  };

  const handleVoiceError = (message: string) => {
    if (message.toLowerCase().includes('no speech detected')) {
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

  return (
    <div
      className="fixed inset-0 z-[110] flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Notes"
    >
      {/* Backdrop */}
      <div
        className={clsx(
          'fixed inset-0 transition-opacity duration-300',
          isAnimating ? 'opacity-100' : 'opacity-0'
        )}
        style={{
          backgroundColor: 'rgba(0, 0, 0, 0.3)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
        }}
        onClick={onClose}
      />

      {/* Sheet */}
      <div
        className={clsx(
          'relative w-full flex flex-col transition-all duration-300 ease-out overflow-hidden',
          'bg-white dark:bg-[#2C2C2E]',
          'max-h-[100%]',
          isAnimating ? 'translate-y-0' : 'translate-y-full'
        )}
        style={{
          borderRadius: '24px 24px 0 0',
          minHeight: '80vh',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header: three-column grid keeps Notes centered */}
        <div
          className={clsx(
            'grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-3 border-b border-[rgba(0,0,0,0.1)] dark:border-[rgba(255,255,255,0.1)] shrink-0',
            isProcessing && 'processing'
          )}
        >
          <div className="flex justify-start min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-[rgba(0,0,0,0.06)] dark:bg-[rgba(255,255,255,0.1)] hover:opacity-80 transition-opacity"
              aria-label="Back"
            >
              <ChevronLeft size={24} className="text-[#1a1a1a] dark:text-white" strokeWidth={2} />
            </button>
          </div>
          <div className="flex flex-col items-center justify-center min-w-0">
            <h2 className="header-title text-[17px] font-semibold text-[#1a1a1a] dark:text-white">
              Notes
            </h2>
            {voiceError && (
              <span className="text-red-500 dark:text-red-400 text-xs mt-0.5">{voiceError}</span>
            )}
          </div>
          <div className="status-text-container justify-self-end flex items-center gap-2">
            <VoiceNoteButton
              onTranscribed={handleTranscribed}
              onError={handleVoiceError}
              onProcessingChange={setIsProcessing}
              onBusyChange={setIsBusy}
              errorDisplay="parent"
              disabled={!isOpen}
            />
          </div>
        </div>

        {/* Content: textarea hidden while recording, processing, or showing error */}
        <div className="flex-1 flex flex-col min-h-0 p-4">
          {!isBusy && !voiceError ? (
            <textarea
              ref={textareaRef}
              value={noteText}
              onChange={e => {
                const v = e.target.value;
                setNoteText(v);
                onTextChange?.(v);
              }}
              placeholder="Add notes..."
              className={clsx(
                'w-full flex-1 min-h-[200px] resize-none outline-none',
                'bg-transparent text-[#1a1a1a] dark:text-white',
                'placeholder:text-[#999999] dark:placeholder:text-[rgba(255,255,255,0.5)]',
                'text-base leading-relaxed'
              )}
              style={{
                padding: 0,
              }}
            />
          ) : (
            <div className="flex-1 min-h-[200px]" aria-hidden />
          )}
        </div>
      </div>
    </div>
  );
}

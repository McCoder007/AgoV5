'use client';

import { useState, useEffect } from 'react';
import clsx from 'clsx';
import { ChevronLeft } from 'lucide-react';
import { PhotosGrid, FilesList } from '@/features/attachments/components';
import { TaskFile } from '@/lib/types';

interface AttachmentsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  photos: string[];
  onRemovePhoto: (index: number) => void;
  onAddPhotosAndFiles: () => void;
  files: TaskFile[];
  onRemoveFile: (fileId: string) => void;
}

const MAX_PHOTOS = 6;
const MAX_FILES = 3;

export function AttachmentsSheet({
  isOpen,
  onClose,
  photos,
  onRemovePhoto,
  onAddPhotosAndFiles,
  files,
  onRemoveFile,
}: AttachmentsSheetProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    let animationTimer: ReturnType<typeof setTimeout>;
    let closeTimer: ReturnType<typeof setTimeout>;

    if (isOpen) {
      setShouldRender(true);
      animationTimer = setTimeout(() => {
        setIsAnimating(true);
      }, 10);
    } else {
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

  return (
    <div
      className="fixed inset-0 z-[110] flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Attachments"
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
          'max-h-[85%]',
          isAnimating ? 'translate-y-0' : 'translate-y-full'
        )}
        style={{
          borderRadius: '24px 24px 0 0',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header: back | Attachments */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[rgba(0,0,0,0.1)] dark:border-[rgba(255,255,255,0.1)] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-[rgba(0,0,0,0.06)] dark:bg-[rgba(255,255,255,0.1)] hover:opacity-80 transition-opacity"
            aria-label="Back"
          >
            <ChevronLeft size={24} className="text-[#1a1a1a] dark:text-white" strokeWidth={2} />
          </button>
          <h2 className="text-[17px] font-semibold text-[#1a1a1a] dark:text-white">
            Attachments
          </h2>
          <div className="w-10" />
        </div>

        {/* Content: PHOTOS + FILES */}
        <div className="flex-1 overflow-y-auto p-4">
          <PhotosGrid
            photos={photos}
            onRemove={onRemovePhoto}
            onAdd={onAddPhotosAndFiles}
            maxPhotos={MAX_PHOTOS}
            showLabel={true}
          />
          <FilesList
            files={files}
            onRemove={onRemoveFile}
            onAdd={onAddPhotosAndFiles}
            maxFiles={MAX_FILES}
            showLabel={true}
          />
        </div>
      </div>
    </div>
  );
}

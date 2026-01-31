'use client';

import { ChevronRight } from 'lucide-react';

interface NotesAttachmentsSectionProps {
  onNotesClick: () => void;
  onAttachmentsClick: () => void;
  photosCount: number;
  filesCount: number;
}

export function NotesAttachmentsSection({
  onNotesClick,
  onAttachmentsClick,
  photosCount,
  filesCount,
}: NotesAttachmentsSectionProps) {
  const attachmentsCount = photosCount + filesCount;

  return (
    <>
      {/* Notes - separate block */}
      <button
        type="button"
        onClick={onNotesClick}
        className="mt-4 w-full flex items-center justify-between px-4 py-3.5 rounded-xl bg-white dark:bg-[rgba(55,65,81,0.4)] border border-[#e5e5e5] dark:border-transparent transition-colors duration-200 cursor-pointer"
      >
        <span className="text-[15px] text-[#1a1a1a] dark:text-white">Notes</span>
        <ChevronRight size={18} className="text-[#c7c7cc] dark:text-[rgba(255,255,255,0.4)]" />
      </button>

      {/* Photos & Files - separate block */}
      <button
        type="button"
        onClick={onAttachmentsClick}
        className="mt-2 w-full flex items-center justify-between px-4 py-3.5 rounded-xl bg-white dark:bg-[rgba(55,65,81,0.4)] border border-[#e5e5e5] dark:border-transparent transition-colors duration-200 cursor-pointer"
      >
        <span className="text-[15px] text-[#1a1a1a] dark:text-white">
          Photos & Files{attachmentsCount > 0 ? ` (${attachmentsCount})` : ''}
        </span>
        <ChevronRight size={18} className="text-[#c7c7cc] dark:text-[rgba(255,255,255,0.4)]" />
      </button>
    </>
  );
}

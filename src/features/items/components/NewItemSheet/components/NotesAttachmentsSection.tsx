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
    <div className="mt-4 w-full">
      <div className="bg-white dark:bg-[#2C2C2E] rounded-xl overflow-hidden border border-[#e5e5e5] dark:border-transparent">
        <button
          type="button"
          onClick={onNotesClick}
          className="w-full flex items-center justify-between px-4 py-3.5 border-b border-[#e5e5e5] dark:border-[#3A3A3C] transition-colors duration-200 cursor-pointer text-left"
        >
          <span className="text-[17px] text-[#1a1a1a] dark:text-white">Notes</span>
          <ChevronRight className="text-[#c7c7cc] dark:text-[#8E8E93] shrink-0" size={17} />
        </button>
        <button
          type="button"
          onClick={onAttachmentsClick}
          className="w-full flex items-center justify-between px-4 py-3.5 transition-colors duration-200 cursor-pointer text-left"
        >
          <span className="text-[17px] text-[#1a1a1a] dark:text-white">
            Photos & Files{attachmentsCount > 0 ? ` (${attachmentsCount})` : ''}
          </span>
          <ChevronRight className="text-[#c7c7cc] dark:text-[#8E8E93] shrink-0" size={17} />
        </button>
      </div>
    </div>
  );
}

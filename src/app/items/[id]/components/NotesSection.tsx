import { ChevronRight } from 'lucide-react';
import { Item } from '@/lib/types';

interface NotesSectionProps {
  item: Item;
  onNavigateToNotes: () => void;
  onNavigateToAttachments: () => void;
  onAddPhotosAndFiles: () => void;
}

/**
 * Section displaying notes and photos & files with clickable rows
 */
export function NotesSection({
  item,
  onNavigateToNotes,
  onNavigateToAttachments,
  onAddPhotosAndFiles
}: NotesSectionProps) {
  const photos = item.notes?.photos;
  const files = item.notes?.files;
  const noteText = item.notes?.text;
  const hasPhotos = photos && photos.length > 0;
  const hasFiles = files && files.length > 0;
  const hasAttachments = hasPhotos || hasFiles;
  const hasText = !!noteText;
  const attachmentCount = (photos?.length || 0) + (files?.length || 0);

  // Helper function to truncate note preview
  const getNotePreview = (text: string): string => {
    const cleaned = text.replace(/\s+/g, ' ').trim();
    if (cleaned.length <= 50) return cleaned;
    return cleaned.substring(0, 50).trim() + '...';
  };

  return (
    <section className="pt-6 mb-5">
      <div className="rounded-xl overflow-hidden bg-white dark:bg-[#1c1c1e] border border-[#e5e5e5] dark:border-transparent">
        {/* Notes Row */}
        <button
          onClick={onNavigateToNotes}
          className="w-full flex items-center justify-between px-4 py-[14px] transition-colors duration-200 hover:bg-[#e5e5ea] dark:hover:bg-[#3a3a3c] active:bg-[#e5e5ea] dark:active:bg-[#3a3a3c]"
          style={{
            minHeight: '50px',
            borderTopLeftRadius: '12px',
            borderTopRightRadius: '12px'
          }}
          aria-label={hasText ? 'Edit notes' : 'Add note'}
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {/* Icon */}
            {hasText ? (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="flex-shrink-0"
                style={{ opacity: 0.6 }}
              >
                <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            ) : (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#007aff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="flex-shrink-0"
              >
                <path d="M12 4v16m8-8H4" />
              </svg>
            )}

            {/* Label and Preview */}
            <div className="flex-1 min-w-0 text-left">
              {hasText ? (
                <>
                  <div
                    style={{
                      fontSize: '15px',
                      fontWeight: 400,
                      color: '#1a1a1a',
                      marginBottom: '2px'
                    }}
                    className="dark:!text-white"
                  >
                    Notes
                  </div>
                  <div
                    style={{
                      fontSize: '13px',
                      color: '#999999',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                  >
                    {getNotePreview(noteText)}
                  </div>
                </>
              ) : (
                <div
                  style={{
                    fontSize: '15px',
                    fontWeight: 400,
                    color: '#007aff'
                  }}
                >
                  Add Note
                </div>
              )}
            </div>
          </div>

          {/* Chevron */}
          <ChevronRight
            size={18}
            className="flex-shrink-0 ml-3"
            style={{ color: '#c7c7cc' }}
          />
        </button>

        {/* Separator */}
        <div
          className="h-[0.5px] bg-[#e5e5e5] dark:bg-[rgba(255,255,255,0.1)]"
        />

        {/* Photos & Files Row */}
        <button
          onClick={() => hasAttachments ? onNavigateToAttachments() : onAddPhotosAndFiles()}
          className="w-full flex items-center justify-between px-4 py-[14px] transition-colors duration-200 hover:bg-[#e5e5ea] dark:hover:bg-[#3a3a3c] active:bg-[#e5e5ea] dark:active:bg-[#3a3a3c]"
          style={{
            minHeight: '50px',
            borderBottomLeftRadius: '12px',
            borderBottomRightRadius: '12px'
          }}
          aria-label={hasAttachments ? 'View photos and files' : 'Add photos and files'}
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {/* Icon */}
            {hasAttachments ? (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="flex-shrink-0"
                style={{ opacity: 0.6 }}
              >
                <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            ) : (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#007aff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="flex-shrink-0"
              >
                <path d="M12 4v16m8-8H4" />
              </svg>
            )}

            {/* Label */}
            <div
              style={{
                fontSize: '15px',
                fontWeight: hasAttachments ? 400 : 400,
                color: hasAttachments ? '#1a1a1a' : '#007aff'
              }}
              className={hasAttachments ? "dark:!text-white" : ""}
            >
              {hasAttachments ? 'Photos & Files' : 'Add Photos & Files'}
            </div>
          </div>

          {/* Count Badge and Chevron */}
          <div className="flex items-center gap-2 flex-shrink-0 ml-3">
            {hasAttachments && (
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#8e8e93',
                  backgroundColor: 'rgba(142, 142, 147, 0.2)',
                  padding: '3px 8px',
                  borderRadius: '10px'
                }}
              >
                {attachmentCount}
              </span>
            )}
            <ChevronRight
              size={18}
              style={{ color: '#c7c7cc' }}
            />
          </div>
        </button>
      </div>
    </section>
  );
}

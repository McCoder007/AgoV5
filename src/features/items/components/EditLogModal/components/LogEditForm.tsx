import { useRef } from 'react';
import { LogEntry, TaskFile } from '@/lib/types';
import { Calendar, Plus, Image as ImageIcon, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import clsx from 'clsx';
import { PhotosGrid, FilesList } from '@/features/attachments/components';
import { VoiceNoteButton } from '@/features/attachments/components/VoiceNoteButton';
import { ExpandableSection } from '@/shared/components/forms/ExpandableSection';
import { MAX_PHOTOS, MAX_FILES } from '../types';

interface LogEditFormProps {
    log: LogEntry;
    dateInput: string;
    dateError: string;
    note: string;
    photos: string[];
    files: TaskFile[];
    attachmentsExpanded: boolean;
    voiceError: string | null;
    saving: boolean;
    isOpen: boolean;
    onClose: () => void;
    onDateChange: (value: string) => void;
    onDateBlur: () => void;
    onNativeDateChange: (value: string) => void;
    onNoteChange: (value: string) => void;
    onTranscribed: (bullets: string) => void;
    onVoiceError: (message: string) => void;
    onRemovePhoto: (index: number) => void;
    onRemoveFile: (fileId: string) => void;
    onPhotosAndFilesClick: () => void;
    onPhotoPreview?: (photo: string, index: number) => void;
    onFilePreview?: (file: TaskFile) => void;
    setAttachmentsExpanded: (value: boolean) => void;
    onSave: () => void;
    onDelete: () => void;
}

export function LogEditForm({
    log,
    dateInput,
    dateError,
    note,
    photos,
    files,
    attachmentsExpanded,
    voiceError,
    saving,
    isOpen,
    onClose,
    onDateChange,
    onDateBlur,
    onNativeDateChange,
    onNoteChange,
    onTranscribed,
    onVoiceError,
    onRemovePhoto,
    onRemoveFile,
    onPhotosAndFilesClick,
    onPhotoPreview,
    onFilePreview,
    setAttachmentsExpanded,
    onSave,
    onDelete,
}: LogEditFormProps) {
    const dateInputRef = useRef<HTMLInputElement>(null);
    const nativeDateRef = useRef<HTMLInputElement>(null);

    return (
        <>
            {/* Header: Cancel | Edit Entry | Save */}
            <div className="flex items-center justify-between px-4 pb-3 shrink-0">
                <button
                    type="button"
                    onClick={onClose}
                    className="text-[17px] font-medium py-2 pr-4 text-[#007AFF] hover:opacity-80"
                >
                    Cancel
                </button>
                <h2 className="text-[17px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Edit Entry
                </h2>
                <button
                    type="button"
                    onClick={onSave}
                    disabled={saving || !!dateError}
                    className="text-[17px] font-semibold py-2 pl-4 text-[#007AFF] disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-80"
                >
                    {saving ? 'Saving...' : 'Save'}
                </button>
            </div>

            {/* Scrollable Content */}
            <div
                className="flex-1 overflow-y-auto overflow-x-hidden px-5"
                style={{ scrollbarWidth: 'thin' }}
            >
                <div className="pb-5">
                    {/* Date Field */}
                    <div className="mb-5">
                        <label htmlFor="edit-date" className="block text-[13px] font-medium uppercase mb-2" style={{ letterSpacing: '0.5px', color: 'var(--text-label)' }}>
                            DATE
                        </label>
                        <div className="relative">
                            <input
                                ref={dateInputRef}
                                type="text"
                                id="edit-date"
                                inputMode="numeric"
                                value={dateInput}
                                onChange={e => onDateChange(e.target.value)}
                                onBlur={onDateBlur}
                                onClick={() => {
                                    try {
                                        (nativeDateRef.current as any)?.showPicker();
                                    } catch (e) {
                                        nativeDateRef.current?.focus();
                                    }
                                }}
                                placeholder="mm/dd/yyyy"
                                className={clsx(
                                    "w-full pl-4 pr-12 py-3.5 text-base rounded-xl outline-none transition-all duration-200 placeholder:opacity-50",
                                    "bg-white dark:bg-[var(--surface-tertiary)] border border-[#e5e5e5] dark:border-transparent",
                                    dateError
                                        ? "focus:shadow-[0_4px_12px_rgba(239,68,68,0.15)]"
                                        : "focus:shadow-[0_4px_12px_rgba(59,130,246,0.15)]"
                                )}
                                style={{
                                    color: 'var(--text-primary)',
                                    borderRadius: 'var(--radius-md)'
                                }}
                            />
                            <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        try {
                                            (nativeDateRef.current as any)?.showPicker();
                                        } catch (e) {
                                            nativeDateRef.current?.focus();
                                        }
                                    }}
                                    className="w-5 h-5 flex items-center justify-center opacity-50"
                                >
                                    <Calendar size={20} style={{ color: 'var(--text-label)' }} strokeWidth={2} />
                                </button>
                                <input
                                    ref={nativeDateRef}
                                    type="date"
                                    value={log.date}
                                    className="absolute inset-0 opacity-0 cursor-pointer z-10 w-full h-full"
                                    onChange={e => onNativeDateChange(e.target.value)}
                                    max={format(new Date(), 'yyyy-MM-dd')}
                                />
                            </div>
                        </div>
                        {dateError && (
                            <p className="text-sm font-medium text-red-500 mt-2">{dateError}</p>
                        )}
                    </div>

                    {/* Note Field */}
                    <div className="mb-5">
                        <div className="relative">
                            <textarea
                                id="edit-note"
                                placeholder="Add details, observations, or reminders..."
                                value={note}
                                onChange={e => onNoteChange(e.target.value)}
                                className="w-full pl-4 pr-4 py-3 pb-16 text-base rounded-xl outline-none transition-all duration-200 resize-y bg-white dark:bg-[var(--surface-tertiary)] border border-[#e5e5e5] dark:border-transparent placeholder:text-[#999999] dark:placeholder:opacity-50"
                                style={{
                                    minHeight: '225px',
                                    color: 'var(--text-primary)',
                                    borderRadius: 'var(--radius-md)'
                                }}
                            />
                            <div className="absolute bottom-3 right-3">
                                <VoiceNoteButton
                                    onTranscribed={onTranscribed}
                                    onError={onVoiceError}
                                    disabled={saving || !isOpen}
                                />
                            </div>
                        </div>
                        {voiceError && (
                            <div className="mt-2">
                                <span
                                    className="text-red-500 dark:text-red-400 text-sm animate-fade-out"
                                    style={{
                                        fontSize: '13px'
                                    }}
                                >
                                    {voiceError}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Add Photos & Files Section */}
                    {photos.length === 0 && files.length === 0 ? (
                        <div className="mb-6">
                            <button
                                type="button"
                                onClick={onPhotosAndFilesClick}
                                className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200 cursor-pointer bg-white dark:bg-[var(--surface-tertiary)] border-y border-[#e5e5e5] dark:border-y-0 dark:border-transparent"
                            >
                                <div className="flex items-center gap-3">
                                    <div style={{ color: 'var(--color-primary)' }}>
                                        <Plus size={20} />
                                    </div>
                                    <span
                                        className="font-medium"
                                        style={{
                                            fontSize: '16px',
                                            color: 'var(--color-primary)',
                                        }}
                                    >
                                        Add Photos & Files
                                    </span>
                                </div>
                                <ChevronRight
                                    size={20}
                                    style={{
                                        color: 'var(--text-tertiary)',
                                    }}
                                />
                            </button>
                        </div>
                    ) : (
                        <ExpandableSection
                            icon={<ImageIcon size={20} />}
                            label={`Photos & Files (${photos.length + files.length})`}
                            expanded={attachmentsExpanded}
                            onToggle={() => setAttachmentsExpanded(!attachmentsExpanded)}
                        >
                            <div>
                                {/* Photos Grid */}
                                <PhotosGrid
                                    photos={photos}
                                    onRemove={onRemovePhoto}
                                    onAdd={onPhotosAndFilesClick}
                                    onPreview={onPhotoPreview}
                                    maxPhotos={MAX_PHOTOS}
                                    showLabel={false}
                                />

                                {/* Files List */}
                                <FilesList
                                    files={files}
                                    onRemove={onRemoveFile}
                                    onAdd={onPhotosAndFilesClick}
                                    onPreview={onFilePreview}
                                    maxFiles={MAX_FILES}
                                    showLabel={false}
                                />
                            </div>
                        </ExpandableSection>
                    )}
                </div>
            </div>

            {/* Delete (full width at bottom) */}
            <div className="px-4 pb-6 pt-0 shrink-0">
                <button
                    type="button"
                    onClick={onDelete}
                    className="block w-full py-4 text-center text-base font-semibold border-none cursor-pointer transition-all duration-200 bg-transparent hover:bg-[rgba(239,68,68,0.1)]"
                    style={{ color: '#dc2626' }}
                >
                    Delete
                </button>
            </div>
        </>
    );
}

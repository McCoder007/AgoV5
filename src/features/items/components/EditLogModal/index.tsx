'use client';

import { useEffect } from 'react';
import clsx from 'clsx';
import { useBottomSheetAnimation } from '@/shared/hooks/useBottomSheetAnimation';
import { useSwipeToClose } from '@/shared/hooks/useSwipeToClose';
import { useDarkMode } from '@/shared/hooks/useDarkMode';
import { EditLogModalProps } from './types';
import { useLogEditor } from './hooks/useLogEditor';
import { useLogOperations } from './hooks/useLogOperations';
import { DeleteConfirmation } from './components/DeleteConfirmation';
import { LogEditForm } from './components/LogEditForm';

export * from './types';

export function EditLogModal({
    isOpen,
    onClose,
    log,
    onSave,
    onDelete,
    onShowToast,
    onPhotoPreview,
    onFilePreview
}: EditLogModalProps) {
    const isDarkMode = useDarkMode();
    const { isAnimating, shouldRender } = useBottomSheetAnimation(isOpen);
    const { sheetRef, handleRef, touchHandlers } = useSwipeToClose({ onClose });

    // Form state management
    const editor = useLogEditor({ isOpen, log });

    // Operations (save, delete, file handling)
    const operations = useLogOperations({
        onSave,
        onDelete,
        onClose,
        onShowToast
    });

    // Handle Escape key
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

    // Reset delete confirmation when modal closes
    useEffect(() => {
        if (!isOpen) {
            operations.setShowDeleteConfirm(false);
        }
    }, [isOpen, operations]);

    if (!shouldRender || !log) return null;

    const handleSave = () => {
        const formData = editor.getFormData();
        operations.handleSave(formData);
    };

    const handlePhotosAndFilesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        operations.handlePhotosAndFilesSelect(
            e,
            editor.photos,
            editor.files,
            editor.addPhotos,
            editor.addFiles
        );
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex items-end justify-center"
            role="dialog"
            aria-modal="true"
        >
            {/* Backdrop */}
            <div
                className={clsx(
                    "fixed inset-0 transition-opacity",
                    isAnimating ? "opacity-100" : "opacity-0"
                )}
                style={{
                    backgroundColor: 'var(--backdrop-color)',
                    backdropFilter: 'blur(var(--backdrop-blur))',
                    WebkitBackdropFilter: 'blur(var(--backdrop-blur))',
                    transitionDuration: 'var(--duration-sheet)',
                    transitionTimingFunction: 'var(--easing-sheet)',
                }}
                onClick={onClose}
            />

            {/* Bottom Sheet */}
            <div
                ref={sheetRef}
                className={clsx(
                    "relative w-full max-w-[500px] mx-auto flex flex-col max-h-[85vh] modal-shadow transition-transform",
                    "bg-white dark:bg-[var(--surface-elevated)]",
                    isAnimating ? "translate-y-0" : "translate-y-full"
                )}
                style={{
                    borderTopLeftRadius: 'var(--radius-xl)',
                    borderTopRightRadius: 'var(--radius-xl)',
                    transitionDuration: 'var(--duration-sheet)',
                    transitionTimingFunction: 'var(--easing-sheet)',
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Handle bar */}
                <div
                    ref={handleRef}
                    className="flex justify-center pt-3 pb-2 shrink-0"
                    {...touchHandlers}
                >
                    <div
                        className="w-9 h-1.5 rounded-full"
                        style={{
                            background: isDarkMode ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)',
                        }}
                    />
                </div>
                {operations.showDeleteConfirm ? (
                    <DeleteConfirmation
                        isDeleting={operations.isDeleting}
                        onCancel={() => operations.setShowDeleteConfirm(false)}
                        onConfirm={operations.handleDelete}
                    />
                ) : (
                    <LogEditForm
                        log={log}
                        dateInput={editor.dateInput}
                        dateError={editor.dateError}
                        note={editor.note}
                        photos={editor.photos}
                        files={editor.files}
                        attachmentsExpanded={editor.attachmentsExpanded}
                        voiceError={editor.voiceError}
                        saving={operations.saving}
                        isOpen={isOpen}
                        onClose={onClose}
                        onDateChange={editor.handleDateChange}
                        onDateBlur={editor.handleDateBlur}
                        onNativeDateChange={editor.handleNativeDateChange}
                        onNoteChange={editor.handleNoteChange}
                        onTranscribed={editor.handleTranscribed}
                        onVoiceError={(msg) => editor.handleVoiceError(msg, onShowToast)}
                        onRemovePhoto={editor.removePhoto}
                        onRemoveFile={editor.removeFile}
                        onPhotosAndFilesClick={operations.handlePhotosAndFilesClick}
                        onPhotoPreview={onPhotoPreview}
                        onFilePreview={onFilePreview}
                        setAttachmentsExpanded={editor.setAttachmentsExpanded}
                        onSave={handleSave}
                        onDelete={() => operations.setShowDeleteConfirm(true)}
                    />
                )}
            </div>

            {/* Hidden file input for photos and files */}
            <input
                type="file"
                accept="image/*,application/pdf,.pdf,.doc,.docx,.txt"
                multiple
                onChange={handlePhotosAndFilesSelect}
                ref={operations.photosAndFilesInputRef}
                style={{ display: 'none' }}
            />
        </div>
    );
}

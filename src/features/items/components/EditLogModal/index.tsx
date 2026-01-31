'use client';

import { useState, useEffect, useRef } from 'react';
import clsx from 'clsx';
import { useSheetAnimation } from '@/shared/hooks/useSheetAnimation';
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
    const { isEntering, shouldRender } = useSheetAnimation(isOpen);
    const modalRef = useRef<HTMLDivElement>(null);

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
            className="fixed inset-0 z-[100] flex items-center justify-center p-5"
            role="dialog"
            aria-modal="true"
        >
            {/* Backdrop */}
            <div
                className={clsx(
                    "fixed inset-0 transition-opacity",
                    isEntering ? "opacity-100" : "opacity-0"
                )}
                style={{
                    backgroundColor: 'var(--backdrop-color)',
                    backdropFilter: 'blur(var(--backdrop-blur))',
                    WebkitBackdropFilter: 'blur(var(--backdrop-blur))',
                    transitionDuration: 'var(--duration-normal)'
                }}
                onClick={onClose}
            />

            {/* Modal */}
            <div
                ref={modalRef}
                className={clsx(
                    "relative w-full max-w-[500px] flex flex-col max-h-[90vh] modal-shadow",
                    "bg-white dark:bg-[var(--surface-elevated)]",
                    isEntering ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                )}
                style={{
                    borderRadius: 'var(--radius-2xl)',
                    transitionProperty: 'opacity, transform',
                    transitionDuration: 'var(--duration-normal)',
                    transitionTimingFunction: 'var(--easing-default)'
                }}
                onClick={(e) => e.stopPropagation()}
            >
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

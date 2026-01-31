import { useState, useEffect } from 'react';
import { LogEntry, TaskFile } from '@/lib/types';
import { format, parse, isValid, isFuture } from 'date-fns';

interface UseLogEditorOptions {
    isOpen: boolean;
    log: LogEntry | null;
}

export function useLogEditor({ isOpen, log }: UseLogEditorOptions) {
    const [dateInput, setDateInput] = useState('');
    const [dateError, setDateError] = useState('');
    const [note, setNote] = useState('');
    const [photos, setPhotos] = useState<string[]>([]);
    const [files, setFiles] = useState<TaskFile[]>([]);
    const [attachmentsExpanded, setAttachmentsExpanded] = useState(false);
    const [voiceError, setVoiceError] = useState<string | null>(null);

    // Initialize form from log data
    useEffect(() => {
        if (isOpen && log) {
            // Reset all form states on open
            setDateError('');
            // Convert YYYY-MM-DD to MM/dd/yyyy
            try {
                const [y, m, d] = log.date.split('-').map(Number);
                const dateObj = new Date(y, m - 1, d);
                setDateInput(format(dateObj, 'MM/dd/yyyy'));
            } catch {
                setDateInput('');
            }
            setNote(log.note || '');
            setPhotos(log.photos || []);
            setFiles(log.files || []);
            // Set expandable sections based on content
            setAttachmentsExpanded(!!((log.photos && log.photos.length > 0) || (log.files && log.files.length > 0)));
        }
    }, [isOpen, log]);

    const validateDate = (val: string) => {
        if (!val) {
            setDateError('Date is required');
            return false;
        }

        // Try mm/dd/yyyy
        const parsed = parse(val, 'MM/dd/yyyy', new Date());
        if (!isValid(parsed)) {
            setDateError('Please use mm/dd/yyyy');
            return false;
        }

        if (isFuture(parsed)) {
            setDateError('Date cannot be in the future');
            return false;
        }

        setDateError('');
        return true;
    };

    const handleDateChange = (value: string) => {
        setDateInput(value);
        if (dateError) setDateError('');
    };

    const handleDateBlur = () => {
        validateDate(dateInput);
    };

    const handleNativeDateChange = (value: string) => {
        if (value) {
            const dateObj = new Date(value + 'T00:00:00');
            setDateInput(format(dateObj, 'MM/dd/yyyy'));
            setDateError('');
        }
    };

    const handleNoteChange = (value: string) => {
        setNote(value);
    };

    const handleTranscribed = (bullets: string) => {
        setNote(prev => {
            if (!prev.trim()) return bullets;
            return prev.trim() + '\n\n' + bullets;
        });
    };

    const handleVoiceError = (message: string, onShowToast?: (msg: string) => void) => {
        // Check if it's a "no speech detected" error for inline display
        if (message.toLowerCase().includes('no speech detected')) {
            setVoiceError('No speech detected');
            setTimeout(() => setVoiceError(null), 3000);
        } else {
            // For other errors, use the toast
            onShowToast?.(message);
        }
    };

    const addPhotos = (newPhotos: string[]) => {
        setPhotos([...photos, ...newPhotos]);
        if (newPhotos.length > 0) {
            setAttachmentsExpanded(true);
        }
    };

    const removePhoto = (index: number) => {
        setPhotos(photos.filter((_, i) => i !== index));
    };

    const addFiles = (newFiles: TaskFile[]) => {
        setFiles([...files, ...newFiles]);
        if (newFiles.length > 0) {
            setAttachmentsExpanded(true);
        }
    };

    const removeFile = (fileId: string) => {
        setFiles(files.filter(f => f.id !== fileId));
    };

    const getFormData = () => {
        if (!validateDate(dateInput)) {
            return null;
        }

        const parsed = parse(dateInput, 'MM/dd/yyyy', new Date());
        const dateStr = format(parsed, 'yyyy-MM-dd');

        return {
            date: dateStr,
            note: note.trim() || undefined,
            photos: photos.length > 0 ? photos : undefined,
            files: files.length > 0 ? files : undefined
        };
    };

    return {
        // Form fields
        dateInput,
        dateError,
        note,
        photos,
        files,
        attachmentsExpanded,
        voiceError,
        // Handlers
        handleDateChange,
        handleDateBlur,
        handleNativeDateChange,
        handleNoteChange,
        handleTranscribed,
        handleVoiceError,
        setAttachmentsExpanded,
        addPhotos,
        removePhoto,
        addFiles,
        removeFile,
        // Validation
        validateDate,
        getFormData,
    };
}

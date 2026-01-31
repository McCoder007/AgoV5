'use client';

import { TaskFile } from '@/lib/types';

interface FilesListProps {
    files: TaskFile[];
    onRemove: (fileId: string) => void;
    onAdd: () => void;
    onPreview?: (file: TaskFile) => void;
    maxFiles?: number;
    showLabel?: boolean;
}

// Format file size
const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};

// Get file icon based on type
const getFileIcon = (type: string) => {
    if (type === 'application/pdf') {
        return (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="#DC2626" stroke="none">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
            </svg>
        );
    }
    if (type.includes('word') || type.includes('document')) {
        return (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="#2B579A" stroke="none">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
            </svg>
        );
    }
    if (type.includes('excel') || type.includes('spreadsheet')) {
        return (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="#217346" stroke="none">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
            </svg>
        );
    }
    if (type.startsWith('image/')) {
        return (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
            </svg>
        );
    }
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
        </svg>
    );
};

export function FilesList({
    files,
    onRemove,
    onAdd,
    onPreview,
    maxFiles = 3,
    showLabel = true
}: FilesListProps) {
    return (
        <div style={{ marginBottom: '20px' }}>
            {showLabel && (
                <label
                    className="block text-[rgba(0,0,0,0.5)] dark:text-[rgba(255,255,255,0.6)]"
                    style={{
                        fontSize: '13px',
                        fontWeight: 500,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        marginBottom: '8px'
                    }}
                >
                    Files
                </label>
            )}

            {/* Files List */}
            <div className="space-y-2">
                {files.map((file) => (
                    <div
                        key={file.id}
                        onClick={() => onPreview?.(file)}
                        className="flex items-center gap-3 cursor-pointer bg-[#1c1c1e] dark:bg-[#1c1c1e] rounded-[10px]"
                        style={{
                            padding: '12px'
                        }}
                    >
                        <div className="flex-shrink-0">
                            {getFileIcon(file.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div
                                className="text-white dark:text-white truncate"
                                style={{
                                    fontSize: '15px',
                                    fontWeight: 500
                                }}
                            >
                                {file.name}
                            </div>
                            <div
                                className="text-[#8e8e93] dark:text-[#8e8e93]"
                                style={{
                                    fontSize: '13px',
                                    marginTop: '2px'
                                }}
                            >
                                {formatFileSize(file.size)}
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onRemove(file.id);
                            }}
                            className="flex items-center justify-center min-w-[44px] min-h-[44px] hover:opacity-80 transition-opacity flex-shrink-0"
                            aria-label="Remove file"
                            style={{
                                color: '#ff3b30',
                                fontSize: '20px'
                            }}
                        >
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    </div>
                ))}

                {/* Add File Button - only show if under limit */}
                {files.length < maxFiles && (
                    <button
                        type="button"
                        onClick={onAdd}
                        className="w-full flex items-center justify-center transition-opacity hover:opacity-80 bg-transparent border-2 border-dashed rounded-[10px] text-[#007aff]"
                        style={{
                            borderColor: 'rgba(142, 142, 147, 0.3)',
                            padding: '16px',
                            textAlign: 'center',
                            fontSize: '15px',
                            fontWeight: 600
                        }}
                    >
                        + Add File
                    </button>
                )}
            </div>
        </div>
    );
}

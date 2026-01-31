interface DeleteConfirmationProps {
    isDeleting: boolean;
    onCancel: () => void;
    onConfirm: () => void;
}

export function DeleteConfirmation({ isDeleting, onCancel, onConfirm }: DeleteConfirmationProps) {
    return (
        <>
            {/* Confirmation Header */}
            <div className="flex items-start justify-between px-5 pt-5 pb-0 shrink-0">
                <h2 className="text-[22px] font-bold leading-tight mb-6" style={{ letterSpacing: '-0.3px', color: 'var(--text-primary)' }}>
                    Delete Entry?
                </h2>
            </div>

            {/* Confirmation Content */}
            <div className="flex-1 px-5 pb-8">
                <p className="text-base" style={{ color: 'var(--text-label)' }}>
                    This action cannot be undone.
                </p>
            </div>

            {/* Confirmation Actions */}
            <div className="px-8 pb-8 pt-0 shrink-0">
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="flex-1 py-4 px-4 rounded-2xl text-base font-semibold border-none cursor-pointer transition-all duration-200 bg-transparent hover:bg-[rgba(107,114,128,0.1)]"
                        style={{ color: 'var(--text-label)' }}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isDeleting}
                        className="flex-1 py-4 px-4 rounded-2xl text-base font-semibold border-none cursor-pointer transition-all duration-200 bg-[#ef4444] text-white hover:bg-[#dc2626] disabled:opacity-50"
                    >
                        {isDeleting ? 'Deleting...' : 'Delete'}
                    </button>
                </div>
            </div>
        </>
    );
}

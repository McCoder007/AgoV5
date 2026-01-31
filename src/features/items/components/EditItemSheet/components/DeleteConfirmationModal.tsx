import { AlertTriangle } from 'lucide-react';

interface DeleteConfirmationModalProps {
    itemTitle: string;
    onCancel: () => void;
    onConfirm: () => void;
}

export function DeleteConfirmationModal({ itemTitle, onCancel, onConfirm }: DeleteConfirmationModalProps) {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                onClick={onCancel}
            />
            <div className="relative bg-white dark:bg-[#1e2530] rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden transform transition-all animate-in fade-in zoom-in duration-200 modal-shadow">
                <div className="p-8 text-center">
                    <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <AlertTriangle size={32} className="text-red-600 dark:text-red-500" />
                    </div>
                    <h3 className="text-xl font-bold text-[#1a1f2e] dark:text-white mb-2">
                        Delete "{itemTitle}"?
                    </h3>
                    <p className="text-[#6b7280] dark:text-[#9ca3af]">
                        This removes the item and its history. This action cannot be undone.
                    </p>
                </div>
                <div className="flex border-t border-gray-100 dark:border-gray-800">
                    <button
                        onClick={onCancel}
                        className="flex-1 px-6 py-5 text-[#6b7280] dark:text-[#9ca3af] font-bold hover:bg-[#f5f7fa] dark:hover:bg-[#2a3142] transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        className="flex-1 px-6 py-5 bg-red-600 dark:bg-red-500 text-white font-bold hover:bg-red-700 dark:hover:bg-red-600 transition-colors"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
}

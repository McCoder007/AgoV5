import { useState } from 'react';

/**
 * Hook to manage state for multiple sub-sheets
 * Provides open/close handlers for each sub-sheet
 */
export function useSubSheets() {
    const [isAppearanceOpen, setIsAppearanceOpen] = useState(false);
    const [isCategoryManagementOpen, setIsCategoryManagementOpen] = useState(false);
    const [isBackupRestoreOpen, setIsBackupRestoreOpen] = useState(false);
    const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);

    return {
        appearance: {
            isOpen: isAppearanceOpen,
            open: () => setIsAppearanceOpen(true),
            close: () => setIsAppearanceOpen(false),
        },
        categoryManagement: {
            isOpen: isCategoryManagementOpen,
            open: () => setIsCategoryManagementOpen(true),
            close: () => setIsCategoryManagementOpen(false),
        },
        backupRestore: {
            isOpen: isBackupRestoreOpen,
            open: () => setIsBackupRestoreOpen(true),
            close: () => setIsBackupRestoreOpen(false),
        },
        clearData: {
            isOpen: isClearDialogOpen,
            open: () => setIsClearDialogOpen(true),
            close: () => setIsClearDialogOpen(false),
        },
    };
}

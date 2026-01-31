import { ChevronRight } from 'lucide-react';
import { Category } from '@/lib/types';
import { AppearanceSheet } from '@/features/settings/components/AppearanceSheet';
import { CategoryManagementSheet } from '@/features/categories/components/CategoryManagementSheet';
import { ClearDataDialog } from '@/features/settings/components/ClearDataDialog';
import { BackupRestoreSheet } from '@/features/settings/components/BackupRestoreSheet';
import { categoriesRepo } from '@/lib/storage/categoriesRepo';
import { itemsRepo } from '@/lib/storage/itemsRepo';

interface SettingsSectionProps {
    isDarkMode: boolean;
    prefs: {
        theme: 'system' | 'light' | 'dark';
        density: 'regular' | 'compact';
    };
    onPrefsUpdate: (updates: Partial<{ theme: 'system' | 'light' | 'dark'; density: 'regular' | 'compact' }>) => Promise<void>;
    categories: Category[];
    items: { categoryId: string }[];
    onCategoryCreated: () => void;
    onClose: () => void;
    subSheets: {
        appearance: { isOpen: boolean; open: () => void; close: () => void };
        categoryManagement: { isOpen: boolean; open: () => void; close: () => void };
        backupRestore: { isOpen: boolean; open: () => void; close: () => void };
        clearData: { isOpen: boolean; open: () => void; close: () => void };
    };
}

export function SettingsSection({
    isDarkMode,
    prefs,
    onPrefsUpdate,
    categories,
    items,
    onCategoryCreated,
    onClose,
    subSheets,
}: SettingsSectionProps) {
    const handleResetIcons = async () => {
        if (confirm('Reset all default category icons and clear item icon overrides?')) {
            await categoriesRepo.resetDefaultCategoryIcons();
            await itemsRepo.clearAllItemIcons();
            onCategoryCreated(); // Refresh categories
            onClose();
            // Force a soft reload to refresh items
            window.location.reload();
        }
    };

    return (
        <>
            <div
                className="mt-7 pt-6 px-4"
                style={{
                    borderTop: `1px solid ${isDarkMode ? '#38383a' : '#e5e5ea'}`,
                    paddingBottom: 'calc(24px + env(safe-area-inset-bottom, 0px))'
                }}
            >
                <h3
                    className="text-xs font-semibold uppercase tracking-wide mb-3 px-1"
                    style={{ color: '#8e8e93', letterSpacing: '0.5px' }}
                >
                    Settings
                </h3>
                <div
                    className="flex flex-col rounded-xl overflow-hidden"
                    style={{ background: isDarkMode ? '#2c2c2e' : '#f2f2f7' }}
                >
                    <button
                        onClick={subSheets.appearance.open}
                        className="py-4 px-5 flex justify-between items-center transition-all cursor-pointer text-left"
                        style={{ color: isDarkMode ? '#ffffff' : '#000000' }}
                    >
                        <span className="text-base font-normal">Appearance</span>
                        <ChevronRight size={20} style={{ color: '#8e8e93' }} />
                    </button>

                    <button
                        onClick={subSheets.categoryManagement.open}
                        className="py-4 px-5 flex justify-between items-center transition-all cursor-pointer text-left"
                        style={{
                            borderTop: `1px solid ${isDarkMode ? '#38383a' : '#e5e5ea'}`,
                            color: isDarkMode ? '#ffffff' : '#000000',
                        }}
                    >
                        <span className="text-base font-normal">Manage Categories</span>
                        <ChevronRight size={20} style={{ color: '#8e8e93' }} />
                    </button>

                    <button
                        onClick={subSheets.backupRestore.open}
                        className="py-4 px-5 flex justify-between items-center transition-all cursor-pointer text-left"
                        style={{
                            borderTop: `1px solid ${isDarkMode ? '#38383a' : '#e5e5ea'}`,
                            color: isDarkMode ? '#ffffff' : '#000000',
                        }}
                    >
                        <span className="text-base font-normal">Backup & Restore</span>
                        <ChevronRight size={20} style={{ color: '#8e8e93' }} />
                    </button>

                    <button
                        onClick={handleResetIcons}
                        className="py-4 px-5 flex justify-between items-center transition-all cursor-pointer text-left"
                        style={{
                            borderTop: `1px solid ${isDarkMode ? '#38383a' : '#e5e5ea'}`,
                            color: isDarkMode ? '#ffffff' : '#000000',
                        }}
                    >
                        <span className="text-base font-normal">Reset Category Icons</span>
                        <ChevronRight size={20} style={{ color: '#8e8e93' }} />
                    </button>

                    <button
                        onClick={subSheets.clearData.open}
                        className="py-4 px-5 flex justify-between items-center transition-all cursor-pointer text-left"
                        style={{
                            borderTop: `1px solid ${isDarkMode ? '#38383a' : '#e5e5ea'}`,
                            color: isDarkMode ? '#ffffff' : '#000000',
                        }}
                    >
                        <span className="text-base font-normal">Clear All Data</span>
                        <ChevronRight size={20} style={{ color: '#8e8e93' }} />
                    </button>
                </div>
            </div>

            {/* Sub-sheets */}
            <AppearanceSheet
                isOpen={subSheets.appearance.isOpen}
                onClose={subSheets.appearance.close}
                prefs={prefs}
                onPrefsUpdate={onPrefsUpdate}
                onAppearanceChangeComplete={() => {
                    subSheets.appearance.close();
                    onClose();
                }}
            />

            <CategoryManagementSheet
                isOpen={subSheets.categoryManagement.isOpen}
                onClose={subSheets.categoryManagement.close}
                categories={categories}
                onCategoryChange={onCategoryCreated}
                items={items}
            />

            <BackupRestoreSheet
                isOpen={subSheets.backupRestore.isOpen}
                onClose={subSheets.backupRestore.close}
            />

            <ClearDataDialog
                isOpen={subSheets.clearData.isOpen}
                onClose={subSheets.clearData.close}
                onCleared={() => {
                    subSheets.clearData.close();
                    onClose();
                }}
            />
        </>
    );
}

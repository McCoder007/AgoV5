import { ChevronRight } from 'lucide-react';
import { Category } from '@/lib/types';
import { getCategoryColors } from '@/shared/utils/colorUtils';

interface CategorySelectorRowProps {
    selectedCategory: Category | undefined;
    isDarkMode: boolean;
    onOpenPicker: () => void;
}

export function CategorySelectorRow({ selectedCategory, isDarkMode, onOpenPicker }: CategorySelectorRowProps) {
    return (
        <div className="mb-5">
            <label className="block text-[11px] font-semibold uppercase mb-2" style={{ letterSpacing: '0.5px', color: isDarkMode ? '#98989d' : '#6b7280' }}>
                CATEGORY
            </label>
            <button
                type="button"
                onClick={onOpenPicker}
                className="w-full flex items-center justify-between cursor-pointer transition-colors active:opacity-80"
                style={{
                    padding: '14px 16px',
                    borderRadius: '12px',
                    backgroundColor: isDarkMode ? '#2c2c2e' : '#f3f4f6',
                    border: isDarkMode ? '1px solid #3a3a3c' : '1px solid #e5e7eb',
                }}
            >
                <div className="flex items-center gap-3">
                    {selectedCategory ? (
                        <>
                            <div
                                style={{
                                    width: '12px',
                                    height: '12px',
                                    borderRadius: '6px',
                                    backgroundColor: getCategoryColors(selectedCategory.name, selectedCategory.color, isDarkMode).color,
                                }}
                            />
                            <span style={{ fontSize: '16px', fontWeight: 400, color: isDarkMode ? '#ffffff' : '#1c1c1e' }}>{selectedCategory.name}</span>
                        </>
                    ) : (
                        <span style={{ fontSize: '16px', fontWeight: 400, color: isDarkMode ? '#98989d' : '#6b7280' }}>Select category</span>
                    )}
                </div>
                <ChevronRight
                    size={14}
                    style={{ color: isDarkMode ? '#636366' : '#9ca3af' }}
                />
            </button>
        </div>
    );
}

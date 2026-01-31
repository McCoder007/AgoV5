import { ChevronRight } from 'lucide-react';
import { Category } from '@/lib/types';
import { CategorySquircle } from '@/shared/components/ui';

interface IconSelectorRowProps {
    selectedIcon: string;
    selectedCategory: Category | undefined;
    isDarkMode: boolean;
    onOpenIconPicker: () => void;
}

export function IconSelectorRow({ selectedIcon, selectedCategory, isDarkMode, onOpenIconPicker }: IconSelectorRowProps) {
    return (
        <div className="mb-5">
            <label className="block text-[11px] font-semibold uppercase mb-2" style={{ letterSpacing: '0.5px', color: isDarkMode ? '#98989d' : '#6b7280' }}>
                ICON
            </label>
            <button
                type="button"
                onClick={onOpenIconPicker}
                className="w-full flex items-center justify-between cursor-pointer transition-colors active:opacity-80"
                style={{
                    padding: '14px 16px',
                    borderRadius: '12px',
                    backgroundColor: isDarkMode ? '#2c2c2e' : '#f3f4f6',
                    border: isDarkMode ? '1px solid #3a3a3c' : '1px solid #e5e7eb',
                }}
                aria-label="Change icon"
            >
                <div className="flex items-center gap-3">
                    <CategorySquircle
                        icon={selectedIcon}
                        category={selectedCategory}
                        size="sm"
                        isDarkMode={isDarkMode}
                        ariaLabel={selectedCategory ? `${selectedCategory.name} category` : 'Uncategorized'}
                    />
                    <span
                        style={{
                            fontSize: '16px',
                            fontWeight: 400,
                            fontStyle: 'italic',
                            color: isDarkMode ? '#98989d' : '#6b7280',
                        }}
                    >
                        Tap to change
                    </span>
                </div>
                <ChevronRight
                    size={14}
                    style={{ color: isDarkMode ? '#636366' : '#9ca3af' }}
                />
            </button>
        </div>
    );
}

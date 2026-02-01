import { X } from 'lucide-react';
import clsx from 'clsx';
import { DEFAULT_CATEGORY_COLORS } from '@/lib/types';
import { findColorVariant } from '@/shared/utils/colorUtils';

interface ColorSelectorProps {
    selectedColor: string;
    isDarkMode: boolean;
    onColorSelect: (color: string) => void;
}

export function ColorSelector({ selectedColor, isDarkMode, onColorSelect }: ColorSelectorProps) {
    // Theme-aware colors for halo effect
    const gapColor = isDarkMode ? '#1c1c1e' : '#ffffff';
    const ringColor = isDarkMode ? '#ffffff' : '#000000';

    return (
        <div>
            <label className="block text-sm font-medium mb-2" style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>
                Color
            </label>
            <div
                className="flex gap-2 overflow-x-auto pb-2 color-picker-scroll"
                style={{
                    paddingRight: 'calc(50% - 20px)',
                }}
            >
                {DEFAULT_CATEGORY_COLORS.map((color) => {
                    const variant = findColorVariant(color);
                    const modeColors = variant ? (isDarkMode ? variant.dark : variant.light) : null;
                    const isSelected = selectedColor === color;

                    return (
                        <button
                            key={color}
                            type="button"
                            onClick={() => onColorSelect(color)}
                            className="w-11 h-11 rounded-full transition-all flex-shrink-0 flex items-center justify-center color-picker-swatch"
                            style={{
                                ...(modeColors ? {
                                    backgroundColor: modeColors.text,
                                } : { backgroundColor: color }),
                                ...(isSelected ? {
                                    boxShadow: `0 0 0 3px ${gapColor}, 0 0 0 5px ${ringColor}`,
                                    transform: 'scale(0.818)', // 36px visual (40px * 0.9)
                                } : {
                                    transform: 'scale(0.909)', // 40px visual (44px * 0.909)
                                })
                            }}
                            title={variant ? `${variant.textColor}` : color}
                        >
                        </button>
                    );
                })}
                <button
                    type="button"
                    onClick={() => onColorSelect('')}
                    className={clsx(
                        "w-11 h-11 rounded-full transition-all flex-shrink-0 flex items-center justify-center color-picker-swatch",
                        isDarkMode ? 'bg-gray-700' : 'bg-gray-200'
                    )}
                    style={{
                        ...(!selectedColor ? {
                            boxShadow: `0 0 0 3px ${gapColor}, 0 0 0 5px ${ringColor}`,
                            transform: 'scale(0.818)', // 36px visual (40px * 0.9)
                        } : {
                            transform: 'scale(0.909)', // 40px visual (44px * 0.909)
                        })
                    }}
                    title="Reset to semantic color"
                >
                    <X size={16} className="text-gray-500" />
                </button>
            </div>
        </div>
    );
}

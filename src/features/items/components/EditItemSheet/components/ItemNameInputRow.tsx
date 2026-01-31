import { RefObject } from 'react';

interface ItemNameInputRowProps {
    title: string;
    isDarkMode: boolean;
    isInputFocused: boolean;
    inputRef: RefObject<HTMLInputElement | null>;
    onTitleChange: (value: string) => void;
    onFocus: () => void;
    onBlur: () => void;
}

export function ItemNameInputRow({
    title,
    isDarkMode,
    isInputFocused,
    inputRef,
    onTitleChange,
    onFocus,
    onBlur
}: ItemNameInputRowProps) {
    return (
        <div className="mb-5">
            <label htmlFor="edit-title" className="block text-[11px] font-semibold uppercase mb-2" style={{ letterSpacing: '0.5px', color: isDarkMode ? '#98989d' : '#6b7280' }}>
                ITEM NAME
            </label>
            <div
                className="transition-all duration-200"
                style={{
                    padding: '14px 16px',
                    borderRadius: '12px',
                    backgroundColor: isDarkMode ? '#2c2c2e' : '#f3f4f6',
                    border: isInputFocused
                        ? '1px solid #0a84ff'
                        : isDarkMode ? '1px solid #3a3a3c' : '1px solid #e5e7eb',
                }}
            >
                <input
                    ref={inputRef}
                    type="text"
                    id="edit-title"
                    value={title}
                    onChange={e => onTitleChange(e.target.value)}
                    onFocus={onFocus}
                    onBlur={onBlur}
                    className="w-full outline-none bg-transparent"
                    style={{
                        fontSize: '16px',
                        fontWeight: 400,
                        color: isDarkMode ? '#ffffff' : '#1c1c1e',
                    }}
                    placeholder="Enter item name"
                    autoFocus
                />
            </div>
        </div>
    );
}

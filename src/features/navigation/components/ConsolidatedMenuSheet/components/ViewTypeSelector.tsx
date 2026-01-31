import clsx from 'clsx';
import { ViewType } from '../types';

interface ViewTypeSelectorProps {
    viewType: ViewType;
    isDarkMode: boolean;
    onViewTypeChange: (type: ViewType) => void;
    onClose: () => void;
}

export function ViewTypeSelector({
    viewType,
    isDarkMode,
    onViewTypeChange,
    onClose,
}: ViewTypeSelectorProps) {
    const handleSelect = (type: ViewType) => {
        onViewTypeChange(type);
        setTimeout(() => onClose(), 300);
    };

    return (
        <>
            <h3
                className="text-xs font-semibold uppercase tracking-wide mb-3 px-1"
                style={{ color: '#8e8e93', letterSpacing: '0.5px' }}
            >
                View Type
            </h3>
            <div className="grid grid-cols-2 gap-3">
                {/* List Option */}
                <button
                    onClick={() => handleSelect('list')}
                    className="rounded-xl py-7 px-5 flex flex-col items-center gap-2.5 border-2 transition-all cursor-pointer"
                    style={{
                        background: viewType === 'list'
                            ? 'rgba(0, 122, 255, 0.12)'
                            : (isDarkMode ? '#2c2c2e' : '#f2f2f7'),
                        borderColor: viewType === 'list' ? '#007aff' : 'transparent',
                        color: viewType === 'list' ? '#007aff' : (isDarkMode ? '#ffffff' : '#000000'),
                    }}
                >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="3" y1="6" x2="21" y2="6" />
                        <line x1="3" y1="12" x2="21" y2="12" />
                        <line x1="3" y1="18" x2="21" y2="18" />
                    </svg>
                    <span className="text-[15px] font-medium">List</span>
                </button>

                {/* Calendar Option */}
                <button
                    onClick={() => handleSelect('calendar')}
                    className="rounded-xl py-7 px-5 flex flex-col items-center gap-2.5 border-2 transition-all cursor-pointer"
                    style={{
                        background: viewType === 'calendar'
                            ? 'rgba(0, 122, 255, 0.12)'
                            : (isDarkMode ? '#2c2c2e' : '#f2f2f7'),
                        borderColor: viewType === 'calendar' ? '#007aff' : 'transparent',
                        color: viewType === 'calendar' ? '#007aff' : (isDarkMode ? '#ffffff' : '#000000'),
                    }}
                >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                        <line x1="9" y1="4" x2="9" y2="8" />
                        <line x1="15" y1="4" x2="15" y2="8" />
                    </svg>
                    <span className="text-[15px] font-medium">Calendar</span>
                </button>
            </div>
        </>
    );
}

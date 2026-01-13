'use client';

import React from 'react';

export type ListViewType = 'recent' | 'upcoming';

interface SegmentedControlProps {
    activeView: ListViewType;
    onChange: (view: ListViewType) => void;
}

export function SegmentedControl({ activeView, onChange }: SegmentedControlProps) {
    return (
        <div className="px-5 pt-0 pb-4">
            <div className="flex w-full h-9 p-[2px] rounded-[10px] bg-[#e5e5ea] dark:bg-[#1c1c1e] gap-[2px]">
                <button
                    onClick={() => onChange('recent')}
                    className={`flex-1 flex items-center justify-center text-[15px] font-semibold rounded-[8px] transition-all duration-200 ${activeView === 'recent'
                            ? 'bg-white dark:bg-[#2c2c2e] text-black dark:text-white shadow-sm'
                            : 'bg-transparent text-[#8e8e93] dark:text-[#666666]'
                        }`}
                >
                    Recent
                </button>
                <button
                    onClick={() => onChange('upcoming')}
                    className={`flex-1 flex items-center justify-center text-[15px] font-semibold rounded-[8px] transition-all duration-200 ${activeView === 'upcoming'
                            ? 'bg-white dark:bg-[#2c2c2e] text-black dark:text-white shadow-sm'
                            : 'bg-transparent text-[#8e8e93] dark:text-[#666666]'
                        }`}
                >
                    Upcoming
                </button>
            </div>
        </div>
    );
}

'use client';

import React from 'react';
import { motion } from 'framer-motion';

export type ListViewType = 'recent' | 'upcoming';

interface SegmentedControlProps {
    activeView: ListViewType;
    onChange: (view: ListViewType) => void;
    wrapperClassName?: string;
    containerClassName?: string;
}

export function SegmentedControl({ activeView, onChange, wrapperClassName = "px-5 pt-0 pb-4", containerClassName = "flex w-full h-9 p-[2px] rounded-[10px] bg-[#e5e5ea] dark:bg-[#1c1c1e] gap-[2px]" }: SegmentedControlProps) {
    return (
        <div className={wrapperClassName}>
            <div className={containerClassName}>
                <button
                    onClick={() => onChange('recent')}
                    className="relative flex-1 flex items-center justify-center text-[15px] font-semibold rounded-[8px] transition-colors duration-200 text-[#8e8e93] dark:text-[#666666]"
                >
                    {activeView === 'recent' && (
                        <motion.div
                            layoutId="activeTabBackground"
                            className="absolute inset-0 bg-white dark:bg-[#2c2c2e] rounded-[8px] shadow-sm"
                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                        />
                    )}
                    <span className={`relative z-10 transition-colors duration-200 ${activeView === 'recent' ? 'text-black dark:text-white' : ''}`}>
                        Recent
                    </span>
                </button>
                <button
                    onClick={() => onChange('upcoming')}
                    className="relative flex-1 flex items-center justify-center text-[15px] font-semibold rounded-[8px] transition-colors duration-200 text-[#8e8e93] dark:text-[#666666]"
                >
                    {activeView === 'upcoming' && (
                        <motion.div
                            layoutId="activeTabBackground"
                            className="absolute inset-0 bg-white dark:bg-[#2c2c2e] rounded-[8px] shadow-sm"
                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                        />
                    )}
                    <span className={`relative z-10 transition-colors duration-200 ${activeView === 'upcoming' ? 'text-black dark:text-white' : ''}`}>
                        Upcoming
                    </span>
                </button>
            </div>
        </div>
    );
}

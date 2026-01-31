import React from 'react';

interface TimeSinceBlockProps {
    daysAgo: number;
    className?: string;
}

export function TimeSinceBlock({ daysAgo, className = '' }: TimeSinceBlockProps) {
    let topText = '';
    let bottomText = '';

    if (daysAgo === 0) {
        topText = 'Today';
        bottomText = 'TODAY';
    } else if (daysAgo < 14) {
        // 0-13 days: show as days
        topText = daysAgo.toString();
        bottomText = daysAgo === 1 ? 'DAY AGO' : 'DAYS AGO';
    } else if (daysAgo < 60) {
        // 14-59 days: show as weeks
        const weeks = Math.floor(daysAgo / 7);
        topText = `${weeks}w`;
        bottomText = weeks === 1 ? 'WEEK AGO' : 'WEEKS AGO';
    } else if (daysAgo < 365) {
        // 60-364 days: show as months
        const months = Math.floor(daysAgo / 30);
        topText = `${months}mo`;
        bottomText = months === 1 ? 'MONTH AGO' : 'MONTHS AGO';
    } else {
        // 365+ days: show as years (no remaining days per standards)
        const years = Math.floor(daysAgo / 365);
        topText = `${years}y`;
        bottomText = years === 1 ? 'YEAR AGO' : 'YEARS AGO';
    }

    return (
        <div className={`flex flex-col items-end justify-center min-w-[80px] text-right ${className}`}>
            <span className="text-2xl font-bold tabular-nums leading-tight text-gray-900 dark:text-white">
                {topText}
            </span>
            <span className="text-[10px] font-bold tracking-wider text-gray-400 dark:text-gray-500 uppercase">
                {bottomText}
            </span>
        </div>
    );
}



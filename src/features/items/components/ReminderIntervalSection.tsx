'use client';

import React from 'react';
import { ToggleSwitch } from '@/shared/components/forms/ToggleSwitch';
import type { IntervalUnit, NotifyTiming } from '@/lib/types';
import { ChevronDown, Clock } from 'lucide-react';

interface ReminderIntervalSectionProps {
    enabled: boolean;
    onEnabledChange: (enabled: boolean) => void;
    interval: number;
    onIntervalChange: (interval: number) => void;
    intervalUnit: IntervalUnit;
    onIntervalUnitChange: (unit: IntervalUnit) => void;
    notifyTiming: NotifyTiming;
    onNotifyTimingChange: (timing: NotifyTiming) => void;
    disabled?: boolean;
    disabledReason?: string;
    nextDueText?: string;
    nextDueStyle?: 'normal' | 'soon' | 'urgent' | 'overdue';
    hideNotifyOptions?: boolean;
    /** When true, hide "INTERVAL (OPTIONAL)" label and render as a single row (for use inside DETAILS card). */
    hideSectionLabel?: boolean;
}

const UNIT_OPTIONS: { value: IntervalUnit; label: string }[] = [
    { value: 'days', label: 'days' },
    { value: 'weeks', label: 'weeks' },
    { value: 'months', label: 'months' },
    { value: 'years', label: 'years' },
];

const NOTIFY_OPTIONS: { value: NotifyTiming; label: string }[] = [
    { value: 'overdue', label: 'When overdue' },
    { value: '3-days', label: '3 days before' },
    { value: '1-week', label: '1 week before' },
    { value: 'none', label: "Don't notify me" },
];

export function ReminderIntervalSection({
    enabled,
    onEnabledChange,
    interval,
    onIntervalChange,
    intervalUnit,
    onIntervalUnitChange,
    notifyTiming,
    onNotifyTimingChange,
    disabled = false,
    disabledReason,
    nextDueText,
    nextDueStyle = 'normal',
    hideNotifyOptions = false,
    hideSectionLabel = false,
}: ReminderIntervalSectionProps) {
    const [localInterval, setLocalInterval] = React.useState(interval.toString());

    // Sync local state when prop changes (e.g. from parent or when enabled)
    React.useEffect(() => {
        setLocalInterval(interval.toString());
    }, [interval]);

    const handleToggle = () => {
        if (disabled) return;
        onEnabledChange(!enabled);
    };

    const handleIntervalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setLocalInterval(value);

        const parsed = parseInt(value, 10);
        if (!isNaN(parsed) && parsed > 0) {
            onIntervalChange(parsed);
        }
    };

    const handleIntervalBlur = () => {
        if (localInterval === '' || isNaN(parseInt(localInterval, 10)) || parseInt(localInterval, 10) <= 0) {
            setLocalInterval(interval.toString());
        }
    };

    const rowContent = (
        <>
            <div className="flex-1 min-w-0">
                <div className="text-[15px] font-medium text-[#1a1a1a] dark:text-white">
                    {hideSectionLabel ? 'Interval' : 'Set an interval'}
                </div>
            </div>
            <ToggleSwitch
                enabled={enabled}
                onToggle={handleToggle}
                disabled={disabled}
                ariaLabel="Set an interval"
            />
        </>
    );

    const expandedContentInlineCard = hideSectionLabel && enabled && (
        <>
            <div className="flex gap-2.5 p-3 border-b border-[#3A3A3C]">
                <div className="w-[72px] bg-[#3A3A3C] rounded-lg flex items-center justify-center">
                    <input
                        type="number"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        min={1}
                        value={localInterval}
                        onChange={handleIntervalChange}
                        onBlur={handleIntervalBlur}
                        className="text-white text-[22px] font-medium bg-transparent text-center w-full outline-none"
                    />
                </div>
                <div className="relative flex-1 bg-[#3A3A3C] rounded-lg px-3.5 flex items-center justify-between min-h-[44px]">
                    <select
                        value={intervalUnit}
                        onChange={(e) => onIntervalUnitChange(e.target.value as IntervalUnit)}
                        className="absolute inset-0 w-full opacity-0 cursor-pointer appearance-none"
                        aria-label="Interval unit"
                    >
                        {UNIT_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                    <span className="text-white text-[17px] pointer-events-none">{intervalUnit}</span>
                    <ChevronDown className="text-[#8E8E93] pointer-events-none shrink-0" size={14} />
                </div>
            </div>
            {nextDueText && (
                <div className="flex items-center gap-2 px-4 py-2.5">
                    <Clock className="text-[#6C6C70] shrink-0" size={15} />
                    <span className="text-[#6C6C70] text-[14px]">Next due: </span>
                    <span className="text-blue-500 text-[14px] font-medium">{nextDueText}</span>
                </div>
            )}
        </>
    );

    const expandedContent = hideSectionLabel ? expandedContentInlineCard : (
        <div
            className={`
          overflow-hidden transition-all duration-300 ease-in-out
          ${enabled ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'}
          mt-4
        `}
        >
            <div className="rounded-xl p-4 bg-[#fafafa] dark:bg-[rgba(55,65,81,0.6)]">
                    {/* REPEAT EVERY Section */}
                    <div className={hideNotifyOptions ? '' : 'mb-6'}>
                        <div className="flex gap-3 items-center">
                            {/* Number Input */}
                            <input
                                type="number"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                min="1"
                                value={localInterval}
                                onChange={handleIntervalChange}
                                onBlur={handleIntervalBlur}
                                className="
                  px-4 py-3 text-center text-base font-semibold
                  text-[#1a1a1a] dark:text-white
                  bg-white dark:bg-[rgba(55,65,81,0.6)]
                  border border-[#e5e5e5] dark:border-transparent
                  outline-none
                  focus:ring-2 focus:ring-[#007AFF] focus:ring-opacity-50
                  transition-shadow duration-200
                  rounded-[10px]
                "
                                style={{
                                    width: '80px',
                                }}
                            />

                            {/* Unit Dropdown */}
                            <div className="relative flex-1">
                                <select
                                    value={intervalUnit}
                                    onChange={(e) => onIntervalUnitChange(e.target.value as IntervalUnit)}
                                    className="
                    w-full appearance-none px-4 py-3 pr-10 text-base
                    text-[#1a1a1a] dark:text-white
                    bg-white dark:bg-[rgba(55,65,81,0.6)]
                    border border-[#e5e5e5] dark:border-transparent
                    outline-none cursor-pointer
                    focus:ring-2 focus:ring-[#007AFF] focus:ring-opacity-50
                    transition-shadow duration-200
                    rounded-[10px]
                  "
                                >
                                    {UNIT_OPTIONS.map(opt => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                                <ChevronDown
                                    size={16}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#c7c7cc] dark:text-[rgba(255,255,255,0.4)] pointer-events-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Next Due Info Card (only in edit mode when we have nextDueText) */}
                    {nextDueText && (
                        <div className={`
              flex items-center gap-2 p-3 mt-4 rounded-lg
              bg-white dark:bg-[#1e2530]
            `}>
                            <svg className={`w-5 h-5 shrink-0 ${nextDueStyle === 'overdue' ? 'text-red-500' :
                                nextDueStyle === 'urgent' ? 'text-orange-500' :
                                    'text-[#007AFF]'
                                }`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="8" x2="12" y2="12" />
                                <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                            <span className="text-[14px] text-[#1a1f2e] dark:text-white">
                                {nextDueStyle === 'overdue' ? '' : 'Next due: '}
                                <span className={`font-semibold ${nextDueStyle === 'overdue' ? 'text-red-500' :
                                    nextDueStyle === 'urgent' ? 'text-orange-500' :
                                        'text-[#007AFF]'
                                    }`}>
                                    {nextDueText}
                                </span>
                            </span>
                        </div>
                    )}

                    {/* NOTIFY ME Section - Hidden when hideNotifyOptions is true */}
                    {!hideNotifyOptions && (
                        <div>
                            <label className="block text-[13px] font-semibold uppercase mb-3 text-[#8e8e93] dark:text-[#6b7280]" style={{ letterSpacing: '0.3px' }}>
                                NOTIFY ME
                            </label>
                            <div className="flex flex-col gap-2">
                                {NOTIFY_OPTIONS.map(opt => (
                                    <label
                                        key={opt.value}
                                        className={`
                        flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer
                        bg-white dark:bg-[#1e2530]
                        transition-colors duration-200
                        ${notifyTiming === opt.value
                                                ? 'ring-2 ring-[#007AFF] ring-opacity-50'
                                                : 'hover:bg-gray-50 dark:hover:bg-[#252b38]'
                                            }
                      `}
                                    >
                                        <input
                                            type="radio"
                                            name="notifyTiming"
                                            value={opt.value}
                                            checked={notifyTiming === opt.value}
                                            onChange={() => onNotifyTimingChange(opt.value)}
                                            className="sr-only"
                                        />
                                        {/* Custom radio circle */}
                                        <div className={`
                        w-[22px] h-[22px] rounded-full border-2 shrink-0
                        flex items-center justify-center
                        transition-colors duration-200
                        ${notifyTiming === opt.value
                                                ? 'border-[#007AFF]'
                                                : 'border-[#C7C7CC] dark:border-[#4a4a4f]'
                                            }
                      `}>
                                            {notifyTiming === opt.value && (
                                                <div className="w-[10px] h-[10px] rounded-full bg-[#007AFF]" />
                                            )}
                                        </div>
                                        <span className="text-[17px] text-[#1a1f2e] dark:text-white">
                                            {opt.label}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}
            </div>
        </div>
    );

    if (hideSectionLabel) {
        return (
            <>
                <div
                    onClick={disabled ? undefined : handleToggle}
                    className={`
                        w-full flex items-center justify-between px-4 py-3.5
                        bg-white dark:bg-transparent
                        ${enabled ? 'border-b border-[#3A3A3C]' : ''}
                        ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
                        transition-colors duration-200
                    `}
                    title={disabled ? disabledReason : undefined}
                >
                    {rowContent}
                </div>
                {expandedContent}
            </>
        );
    }

    return (
        <div className="mb-6">
            <label className="block text-[11px] font-semibold uppercase mb-3 text-[#999999] dark:text-[rgba(255,255,255,0.6)]" style={{ letterSpacing: '0.5px' }}>
                {hideNotifyOptions ? 'INTERVAL (OPTIONAL)' : (
                    <>
                        INTERVAL <span className="font-normal">(OPTIONAL)</span>
                    </>
                )}
            </label>
            <div
                onClick={disabled ? undefined : handleToggle}
                className={`
                    flex items-center justify-between px-4 py-3.5 rounded-xl
                    bg-white dark:bg-[rgba(55,65,81,0.4)]
                    border border-[#e5e5e5] dark:border-transparent
                    ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
                    transition-colors duration-200
                `}
                title={disabled ? disabledReason : undefined}
            >
                {rowContent}
            </div>
            {expandedContent}
        </div>
    );
}

'use client';

import React from 'react';
import { ToggleSwitch } from './ToggleSwitch';
import type { IntervalUnit, NotifyTiming } from '@/lib/types';
import { ChevronDown } from 'lucide-react';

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

    return (
        <div className="mb-6">
            {/* Section Label */}
            <label className="block text-[13px] font-medium uppercase mb-3 text-[rgba(255,255,255,0.6)] dark:text-[rgba(255,255,255,0.6)]" style={{ letterSpacing: '0.5px' }}>
                {hideNotifyOptions ? 'INTERVAL (OPTIONAL)' : (
                    <>
                        REMINDER INTERVAL <span className="font-normal">(OPTIONAL)</span>
                    </>
                )}
            </label>

            {/* Toggle Card */}
            <div
                onClick={disabled ? undefined : handleToggle}
                className={`
          flex items-center justify-between px-4 py-3.5 rounded-xl
          ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
          transition-colors duration-200
        `}
                style={{
                    backgroundColor: 'rgba(55, 65, 81, 0.4)',
                }}
                title={disabled ? disabledReason : undefined}
            >
                <div className="flex-1 min-w-0">
                    <div className="text-base font-medium text-white">
                        Set an interval
                    </div>
                </div>
                <ToggleSwitch
                    enabled={enabled}
                    onToggle={handleToggle}
                    disabled={disabled}
                    ariaLabel="Set an interval"
                />
            </div>

            {/* Expanded Options */}
            <div
                className={`
          overflow-hidden transition-all duration-300 ease-in-out
          ${enabled ? 'max-h-[600px] opacity-100 mt-4' : 'max-h-0 opacity-0 mt-0'}
        `}
            >
                <div className="rounded-xl p-4" style={{ backgroundColor: 'rgba(55, 65, 81, 0.6)' }}>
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
                  text-white
                  border-none outline-none
                  focus:ring-2 focus:ring-[#3B82F6] focus:ring-opacity-50
                  transition-shadow duration-200
                "
                                style={{
                                    width: '80px',
                                    backgroundColor: 'rgba(55, 65, 81, 0.6)',
                                    borderRadius: '10px',
                                }}
                            />

                            {/* Unit Dropdown */}
                            <div className="relative flex-1">
                                <select
                                    value={intervalUnit}
                                    onChange={(e) => onIntervalUnitChange(e.target.value as IntervalUnit)}
                                    className="
                    w-full appearance-none px-4 py-3 pr-10 text-base
                    text-white
                    border-none outline-none cursor-pointer
                    focus:ring-2 focus:ring-[#3B82F6] focus:ring-opacity-50
                    transition-shadow duration-200
                  "
                                    style={{
                                        backgroundColor: 'rgba(55, 65, 81, 0.6)',
                                        borderRadius: '10px',
                                    }}
                                >
                                    {UNIT_OPTIONS.map(opt => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                                <ChevronDown
                                    size={16}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[rgba(255,255,255,0.4)] pointer-events-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Next Due Info Card (only in edit mode when we have nextDueText) */}
                    {nextDueText && (
                        <div className={`
              flex items-center gap-2 p-3 mb-6 rounded-lg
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
        </div>
    );
}

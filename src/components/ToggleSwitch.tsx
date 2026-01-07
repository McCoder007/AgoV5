'use client';

import React from 'react';

interface ToggleSwitchProps {
    enabled: boolean;
    onToggle: () => void;
    disabled?: boolean;
    ariaLabel?: string;
}

export function ToggleSwitch({ enabled, onToggle, disabled = false, ariaLabel = 'Toggle' }: ToggleSwitchProps) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-label={ariaLabel}
            disabled={disabled}
            onClick={onToggle}
            className={`
        relative shrink-0 w-[51px] h-[31px] rounded-full border-none
        transition-colors duration-300 ease-in-out
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${enabled
                    ? 'bg-[#007AFF]'
                    : 'bg-[#E5E5EA] dark:bg-[#3a3a3a]'
                }
      `}
        >
            <span
                className={`
          absolute top-[2px] left-[2px] w-[27px] h-[27px] rounded-full bg-white
          shadow-[0_2px_4px_rgba(0,0,0,0.1)]
          transition-transform duration-300 ease-in-out
          ${enabled ? 'translate-x-[20px]' : 'translate-x-0'}
        `}
            />
        </button>
    );
}

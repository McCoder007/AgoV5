'use client';

import { Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import clsx from 'clsx';

interface LastDoneDatePickerProps {
  lastDoneInput: string;
  onLastDoneInputChange: (value: string) => void;
  lastDoneError: string;
  onLastDoneErrorChange: (error: string) => void;
  onDateBlur: () => void;
  onNativeDateChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  lastDoneNativeValue: string;
  dateInputRef: React.RefObject<HTMLInputElement | null>;
  nativeDateRef: React.RefObject<HTMLInputElement | null>;
}

export function LastDoneDatePicker({
  lastDoneInput,
  onLastDoneInputChange,
  lastDoneError,
  onLastDoneErrorChange,
  onDateBlur,
  onNativeDateChange,
  lastDoneNativeValue,
  dateInputRef,
  nativeDateRef,
}: LastDoneDatePickerProps) {
  const handleCalendarClick = () => {
    try {
      (nativeDateRef.current as any)?.showPicker();
    } catch (e) {
      nativeDateRef.current?.focus();
    }
  };

  return (
    <>
      <div className="w-full flex items-center justify-between px-4 py-3.5 bg-white dark:bg-[rgba(55,65,81,0.4)] border-b border-[#e5e5e5] dark:border-[rgba(255,255,255,0.1)]">
        <span className="text-[15px] text-[#1a1a1a] dark:text-white shrink-0">Last Done</span>
        <div className="relative flex-1 min-w-0 flex justify-end">
          <input
            ref={dateInputRef}
            type="text"
            id="lastDone"
            inputMode="numeric"
            value={lastDoneInput}
            placeholder="mm/dd/yyyy"
            onChange={e => {
              onLastDoneInputChange(e.target.value);
              if (lastDoneError) onLastDoneErrorChange('');
            }}
            onBlur={onDateBlur}
            onClick={handleCalendarClick}
            className={clsx(
              "w-full min-w-0 max-w-[140px] text-right text-[15px] py-1 pr-10 rounded outline-none transition-colors",
              "bg-transparent placeholder:text-[#999999] dark:placeholder:text-[rgba(255,255,255,0.5)]",
              lastDoneInput ? "text-[#1a1a1a] dark:text-white" : "text-[#999999] dark:text-[rgba(255,255,255,0.5)]"
            )}
          />
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center">
            <button
              type="button"
              onClick={handleCalendarClick}
              className="w-10 h-10 flex items-center justify-center opacity-80"
              aria-label="Open calendar"
            >
              <CalendarIcon size={20} className="text-[#999999] dark:text-[rgba(255,255,255,0.6)]" strokeWidth={2} />
            </button>
            <input
              ref={nativeDateRef}
              type="date"
              value={lastDoneNativeValue}
              onChange={onNativeDateChange}
              max={format(new Date(), 'yyyy-MM-dd')}
              className="absolute inset-0 opacity-0 cursor-pointer z-10 w-full h-full"
              aria-label="Select date"
            />
          </div>
        </div>
      </div>
      {lastDoneError && (
        <p className="text-sm font-medium text-red-500 px-4 py-2 bg-white dark:bg-[rgba(55,65,81,0.4)]">
          {lastDoneError}
        </p>
      )}
    </>
  );
}

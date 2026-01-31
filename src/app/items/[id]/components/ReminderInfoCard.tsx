import { ChevronRight } from 'lucide-react';

interface ReminderInfoCardProps {
  formatIntervalDisplay: () => string;
  taskStatus: { statusText: string; color: string } | null;
  lastLogDate: string | null;
  nextDueDate: string | null;
  formatFooterDate: (dateStr: string | null | undefined) => string;
  cardPulseAnimation: 'none' | 'done' | 'undo';
  onEdit: () => void;
}

/**
 * Card displaying reminder interval, status, and due dates for items with reminders
 */
export function ReminderInfoCard({
  formatIntervalDisplay,
  taskStatus,
  lastLogDate,
  nextDueDate,
  formatFooterDate,
  cardPulseAnimation,
  onEdit
}: ReminderInfoCardProps) {
  return (
    <button
      onClick={onEdit}
      className={`w-full mt-5 p-4 rounded-xl bg-white dark:bg-[#1c1c1e] border border-[#e5e5e5] dark:border-transparent text-left cursor-pointer transition-colors hover:opacity-90 active:opacity-70 ${
        cardPulseAnimation === 'done' ? 'animate-card-pulse' :
        cardPulseAnimation === 'undo' ? 'animate-card-undo' : ''
      }`}
      aria-label="Edit interval"
    >
      {/* Top Row: Interval Text + Chevron */}
      <div className="flex items-center justify-between mb-2">
        <p className="text-[20px] font-semibold leading-[1.2] text-[#1a1a1a] dark:text-white">
          {formatIntervalDisplay()}
        </p>
        <ChevronRight
          size={18}
          className="flex-shrink-0"
          style={{ color: '#c7c7cc' }}
        />
      </div>

      {/* Status Badge (Overdue) */}
      {taskStatus && (
        <div className="mb-3">
          <span
            className={`text-[13px] font-semibold ${taskStatus.color === 'red' ? 'text-[#FF3B30]' : ''} status-pill-animated`}
          >
            {taskStatus.statusText}
          </span>
        </div>
      )}

      {/* Date Row */}
      <div className="flex gap-4">
        {/* Last Date Column */}
        <div className="flex-1 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-[0.5px] font-semibold text-[#999999] dark:text-[#666]">
            LAST
          </span>
          <span className="text-[15px] font-medium text-[#1a1a1a] dark:text-white">
            {lastLogDate ? formatFooterDate(lastLogDate) : '—'}
          </span>
        </div>

        {/* Due Date Column */}
        <div className="flex-1 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-[0.5px] font-semibold text-[#999999] dark:text-[#666]">
            DUE
          </span>
          <span className="text-[15px] font-medium text-[#1a1a1a] dark:text-white">
            {nextDueDate ? formatFooterDate(nextDueDate) : '—'}
          </span>
        </div>
      </div>
    </button>
  );
}

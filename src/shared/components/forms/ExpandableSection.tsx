'use client';

import { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import clsx from 'clsx';

interface ExpandableSectionProps {
  icon: ReactNode;
  label: string;
  expanded: boolean;
  onToggle: () => void;
  children: ReactNode;
}

export function ExpandableSection({
  icon,
  label,
  expanded,
  onToggle,
  children,
}: ExpandableSectionProps) {
  return (
    <div className="mb-6">
      {/* Collapsed Header Row */}
      <button
        type="button"
        onClick={onToggle}
        className={clsx(
          "w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200 cursor-pointer",
          "bg-white dark:bg-[rgba(55,65,81,0.4)]",
          "border border-[#e5e5e5] dark:border-transparent"
        )}
      >
        <div className="flex items-center gap-2">
          <div className="text-[#007AFF]">
            {icon}
          </div>
          <span className="text-[15px] text-[#007AFF]">
            {label}
          </span>
        </div>
        <ChevronRight
          size={18}
          className={clsx(
            "transition-transform duration-300",
            "text-[#c7c7cc] dark:text-[rgba(255,255,255,0.4)]"
          )}
          style={{
            transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
          }}
        />
      </button>

      {/* Expanded Content */}
      <div
        className={clsx(
          'overflow-hidden transition-all duration-300 ease-in-out',
          expanded ? 'max-h-[1000px] opacity-100 mt-4' : 'max-h-0 opacity-0 mt-0'
        )}
      >
        <div style={{ padding: '0 16px 16px' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

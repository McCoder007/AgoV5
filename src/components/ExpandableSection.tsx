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
        className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200 cursor-pointer"
        style={{
          backgroundColor: 'var(--surface-tertiary)',
        }}
      >
        <div className="flex items-center gap-3">
          <div style={{ color: 'var(--color-primary)' }}>
            {icon}
          </div>
          <span
            className="font-medium"
            style={{
              fontSize: '16px',
              color: 'var(--color-primary)',
            }}
          >
            {label}
          </span>
        </div>
        <ChevronRight
          size={20}
          className="transition-transform duration-300"
          style={{
            color: 'var(--text-tertiary)',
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

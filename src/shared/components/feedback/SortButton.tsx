'use client';

import { ArrowUpDown } from 'lucide-react';
import { useState, useEffect } from 'react';
import clsx from 'clsx';

interface SortButtonProps {
  isActive: boolean;
  onClick: () => void;
  isNonDefault?: boolean;
}

export function SortButton({ isActive, onClick, isNonDefault = false }: SortButtonProps) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  useEffect(() => {
    const checkDarkMode = () => {
      setIsDarkMode(document.documentElement.classList.contains('dark'));
    };
    checkDarkMode();
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <button
      onClick={onClick}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      className={clsx(
        'relative flex-shrink-0 w-10 h-10 rounded-[10px] flex items-center justify-center transition-all duration-200',
        isActive
          ? 'bg-[#007AFF] dark:bg-[#0A84FF]'
          : 'bg-[#f2f2f7] dark:bg-[#2c2c2e]',
        isPressed && 'scale-[0.96]'
      )}
      aria-label="Sort tasks"
      aria-pressed={isActive}
    >
      <ArrowUpDown
        size={18}
        strokeWidth={1.5}
        className={clsx(
          'transition-colors',
          isActive ? 'text-white' : 'text-black dark:text-white'
        )}
      />
      {isNonDefault && (
        <div
          className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-[#FF3B30] transition-transform active:scale-95"
          aria-label="Non-default sort active"
        />
      )}
    </button>
  );
}

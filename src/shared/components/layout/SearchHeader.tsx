'use client';

import { Search, X } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import clsx from 'clsx';

interface SearchHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onMenuClick: () => void;
}

export function SearchHeader({
  searchQuery,
  onSearchChange,
  onMenuClick,
}: SearchHeaderProps) {
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Detect dark mode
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

  // Sync local query with prop when it changes externally
  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocalQuery(value);
    onSearchChange(value);
  };

  const handleClear = () => {
    setLocalQuery('');
    onSearchChange('');
    inputRef.current?.focus();
  };

  const hasSearchText = localQuery.length > 0;

  return (
    <div className="flex items-center gap-5 w-full">
      {/* Smart Menu Button */}
      <button
        onClick={onMenuClick}
        className={clsx(
          'flex-shrink-0 relative h-10 w-10 rounded-[8px] flex items-center justify-center transition-all border-none cursor-pointer',
          isDarkMode
            ? 'bg-[rgba(255,255,255,0.1)] hover:bg-[rgba(255,255,255,0.15)] active:bg-[rgba(255,255,255,0.2)]'
            : 'bg-[rgba(0,0,0,0.05)] hover:bg-[rgba(0,0,0,0.08)] active:bg-[rgba(0,0,0,0.12)]'
        )}
        aria-label="Menu"
        aria-expanded={false}
        aria-haspopup="dialog"
      >
        <span
          className="text-[20px] font-semibold"
          style={{
            color: isDarkMode ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.7)',
          }}
        >
          ≡
        </span>
      </button>

      {/* Ago Logo/Title */}
      <div className="flex-shrink-0">
        <h1 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white whitespace-nowrap">
          Ago
        </h1>
      </div>

      {/* Search Input */}
      <div className="flex-1 relative">
        <div className="relative">
          <Search
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#888888]"
            size={16}
          />
          <input
            ref={inputRef}
            type="text"
            value={localQuery}
            onChange={handleInputChange}
            placeholder="Search"
            className="w-full h-10 pl-8 pr-8 rounded-[10px] border-none bg-[#f5f7fa] dark:bg-[rgba(255,255,255,0.08)] text-gray-900 dark:text-[#ffffff] placeholder-gray-500 dark:placeholder-[#888888] outline-none transition-all duration-200 text-sm"
          />
          {hasSearchText && (
            <button
              onClick={handleClear}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}


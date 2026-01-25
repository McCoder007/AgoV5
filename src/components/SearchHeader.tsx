'use client';

import { Search, X } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import clsx from 'clsx';

interface SearchHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onMenuClick: () => void;
  hasActiveFilters: boolean;
  selectedCategoryName?: string | null;
}

export function SearchHeader({
  searchQuery,
  onSearchChange,
  onMenuClick,
  hasActiveFilters,
  selectedCategoryName,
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
    <div className="flex items-center gap-3 w-full">
      {/* Smart Menu Button */}
      <button
        onClick={onMenuClick}
        className={clsx(
          'flex-shrink-0 relative h-11 w-11 rounded-xl flex items-center justify-center transition-all border-none cursor-pointer',
          isDarkMode
            ? 'bg-[rgba(255,255,255,0.1)] hover:bg-[rgba(255,255,255,0.15)] active:bg-[rgba(255,255,255,0.2)]'
            : 'bg-[rgba(0,0,0,0.05)] hover:bg-[rgba(0,0,0,0.08)] active:bg-[rgba(0,0,0,0.12)]'
        )}
        aria-label="View and filter options"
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
        {hasActiveFilters && (
          <span
            className="absolute top-2 right-2 w-2 h-2 rounded-full"
            style={{
              background: '#007AFF',
              border: `2px solid ${isDarkMode ? '#000000' : '#ffffff'}`,
              boxShadow: isDarkMode ? 'none' : '0 0 0 1px rgba(0, 0, 0, 0.05)',
            }}
          />
        )}
      </button>

      {/* Ago Logo/Title */}
      <div className="flex-shrink-0">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white whitespace-nowrap">
          Ago
          {selectedCategoryName && (
            <>
              <span
                className="mx-1.5 dark:text-[rgba(255,255,255,0.5)]"
                style={{ color: 'rgba(0, 0, 0, 0.3)' }}
              >
                ·
              </span>
              <span className="font-semibold">{selectedCategoryName}</span>
            </>
          )}
        </h1>
      </div>

      {/* Search Input */}
      <div className="flex-1 relative">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#888888]"
            size={20}
          />
          <input
            ref={inputRef}
            type="text"
            value={localQuery}
            onChange={handleInputChange}
            placeholder="Search"
            className="w-full h-11 pl-10 pr-10 rounded-2xl border-none bg-[#f5f7fa] dark:bg-[rgba(255,255,255,0.08)] text-gray-900 dark:text-[#ffffff] placeholder-gray-500 dark:placeholder-[#888888] outline-none transition-all duration-200 focus:-translate-y-0.5 focus:shadow-[0_4px_12px_rgba(59,130,246,0.15),inset_0_2px_4px_rgba(0,0,0,0.04)] dark:focus:shadow-[0_4px_12px_rgba(59,130,246,0.25),inset_0_2px_4px_rgba(0,0,0,0.2)]"
          />
          {hasSearchText && (
            <button
              onClick={handleClear}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}


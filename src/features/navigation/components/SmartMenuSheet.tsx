'use client';

import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Category } from '@/lib/types';
import { getCategoryColors } from '@/shared/utils/colorUtils';
import clsx from 'clsx';

export type SortMethod = 'recently-done' | 'oldest-first' | 'alphabetical' | 'never-done';
export type ViewType = 'list' | 'calendar';
export type MenuTab = 'view' | 'filter' | 'sort';

interface SmartMenuSheetProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  selectedCategory: string | null;
  onCategoryChange: (categoryId: string | null) => void;
  sortMethod: SortMethod;
  onSortChange: (method: SortMethod) => void;
  viewType: ViewType;
  onViewTypeChange: (type: ViewType) => void;
}

const SORT_OPTIONS: { value: SortMethod; label: string }[] = [
  { value: 'recently-done', label: 'Most Recent' },
  { value: 'oldest-first', label: 'Least Recent' },
  { value: 'alphabetical', label: 'Alphabetical' },
  { value: 'never-done', label: 'Never Done' },
];

// Standard category order per spec
const STANDARD_CATEGORY_ORDER = ['Personal', 'Home', 'Health', 'Car', 'Finance', 'Fitness', 'People', 'Pets'];

export function SmartMenuSheet({
  isOpen,
  onClose,
  categories,
  selectedCategory,
  onCategoryChange,
  sortMethod,
  onSortChange,
  viewType,
  onViewTypeChange,
}: SmartMenuSheetProps) {
  const [activeTab, setActiveTab] = useState<MenuTab>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('ago-menu-active-tab') as MenuTab) || 'view';
    }
    return 'view';
  });
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isEntering, setIsEntering] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number>(0);
  const touchCurrentY = useRef<number>(0);
  const isDragging = useRef(false);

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

  // Handle open/close animations
  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsEntering(true);
        });
      });
    } else if (shouldRender) {
      setIsEntering(false);
      setTimeout(() => {
        setShouldRender(false);
      }, 350);
    }
  }, [isOpen, shouldRender]);

  // Save active tab to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined' && activeTab) {
      localStorage.setItem('ago-menu-active-tab', activeTab);
    }
  }, [activeTab]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen || !shouldRender) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const tabs: MenuTab[] = ['view', 'filter', 'sort'];
        const currentIndex = tabs.indexOf(activeTab);
        const nextIndex = e.key === 'ArrowLeft'
          ? (currentIndex - 1 + tabs.length) % tabs.length
          : (currentIndex + 1) % tabs.length;
        setActiveTab(tabs[nextIndex]);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, shouldRender, activeTab, onClose]);

  // Swipe-to-close gesture
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.target === handleRef.current || handleRef.current?.contains(e.target as Node)) {
      touchStartY.current = e.touches[0].clientY;
      touchCurrentY.current = touchStartY.current;
      isDragging.current = true;
    }
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging.current) return;
    touchCurrentY.current = e.touches[0].clientY;
    const deltaY = touchCurrentY.current - touchStartY.current;

    if (deltaY > 0 && sheetRef.current) {
      sheetRef.current.style.transform = `translateY(${deltaY}px)`;
    }
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (!isDragging.current) return;
    isDragging.current = false;

    const deltaY = touchCurrentY.current - touchStartY.current;
    const velocity = Math.abs(deltaY) / 200; // Simple velocity approximation

    if (deltaY > 100 || velocity > 0.5) {
      onClose();
    } else if (sheetRef.current) {
      sheetRef.current.style.transform = '';
    }
  }, [onClose]);

  const handleCategorySelect = useCallback((categoryId: string | null) => {
    onCategoryChange(categoryId);
    setTimeout(() => {
      onClose();
    }, 300);
  }, [onCategoryChange, onClose]);

  const handleSortSelect = useCallback((method: SortMethod) => {
    onSortChange(method);
    setTimeout(() => {
      onClose();
    }, 300);
  }, [onSortChange, onClose]);

  // Organize categories: standard first, then user-created
  const organizedCategories = useMemo(() => {
    const standard: (Category | undefined)[] = new Array(STANDARD_CATEGORY_ORDER.length);
    const userCreated: Category[] = [];

    categories.forEach(cat => {
      const index = STANDARD_CATEGORY_ORDER.indexOf(cat.name);
      if (index >= 0) {
        standard[index] = cat;
      } else {
        userCreated.push(cat);
      }
    });

    return [
      ...standard.filter((cat): cat is Category => cat !== undefined),
      ...userCreated.sort((a, b) => a.name.localeCompare(b.name))
    ];
  }, [categories]);

  if (!shouldRender) return null;

  const sheetContent = (
    <>
      {/* Backdrop */}
      <div
        className={clsx(
          'fixed inset-0 z-[999] transition-opacity',
          isEntering ? 'opacity-100' : 'opacity-0'
        )}
        style={{
          background: isDarkMode ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.3)',
          transitionDuration: '0.3s',
          transitionTimingFunction: 'ease',
        }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Bottom Sheet */}
      <div
        ref={sheetRef}
        className={clsx(
          'fixed left-0 right-0 z-[1000] transition-transform',
          isEntering ? 'translate-y-0' : 'translate-y-full'
        )}
        style={{
          bottom: 0,
          background: isDarkMode ? '#1c1c1e' : '#ffffff',
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',
          padding: '20px 20px calc(32px + env(safe-area-inset-bottom, 0px)) 20px',
          maxHeight: '80vh',
          overflowY: 'auto',
          boxShadow: isDarkMode
            ? '0 -10px 40px rgba(0, 0, 0, 0.5)'
            : '0 -10px 40px rgba(0, 0, 0, 0.15)',
          transitionDuration: '0.35s',
          transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
        }}
        role="dialog"
        aria-modal="true"
        aria-label="View and filter menu"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sheet Handle */}
        <div
          ref={handleRef}
          className="w-9 h-1 rounded-sm mx-auto mb-5"
          style={{
            background: isDarkMode ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.2)',
          }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        />

        {/* Tab Bar */}
        <div
          className="flex gap-1 mb-6 rounded-[10px] p-1"
          style={{
            background: isDarkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.06)',
          }}
          role="tablist"
          aria-label="Menu sections"
        >
          {(['view', 'filter', 'sort'] as MenuTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={clsx(
                'flex-1 py-2.5 text-center rounded-lg text-[15px] font-medium transition-all border-none cursor-pointer',
                activeTab === tab
                  ? isDarkMode
                    ? 'bg-[rgba(255,255,255,0.15)] text-white'
                    : 'bg-[rgba(0,0,0,0.08)] text-black'
                  : isDarkMode
                    ? 'text-[rgba(255,255,255,0.6)] hover:text-[rgba(255,255,255,0.8)]'
                    : 'text-[rgba(0,0,0,0.5)] hover:text-[rgba(0,0,0,0.7)]'
              )}
              role="tab"
              aria-selected={activeTab === tab}
              aria-controls={`${tab}-panel`}
              id={`${tab}-tab`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="min-h-[200px]">
          {/* View Tab */}
          <div
            role="tabpanel"
            id="view-panel"
            aria-labelledby="view-tab"
            hidden={activeTab !== 'view'}
          >
            <div
              className="text-[13px] uppercase tracking-wide mb-3 font-semibold"
              style={{
                color: isDarkMode ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.5)',
              }}
            >
              View Type
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {/* List Option */}
              <button
                onClick={() => {
                  onViewTypeChange('list');
                  setTimeout(() => onClose(), 300);
                }}
                className={clsx(
                  'rounded-xl p-5 text-center flex flex-col items-center gap-2 border-2 transition-all cursor-pointer',
                  viewType === 'list'
                    ? isDarkMode
                      ? 'bg-[rgba(0,122,255,0.2)] border-[#007AFF] text-[#007AFF]'
                      : 'bg-[rgba(0,122,255,0.12)] border-[#007AFF] text-[#007AFF]'
                    : isDarkMode
                      ? 'bg-[rgba(255,255,255,0.08)] border-transparent text-white hover:bg-[rgba(255,255,255,0.12)]'
                      : 'bg-[rgba(0,0,0,0.04)] border-transparent text-black hover:bg-[rgba(0,0,0,0.06)]'
                )}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <rect x="4" y="5" width="16" height="2" rx="1" fill="currentColor" />
                  <rect x="4" y="11" width="16" height="2" rx="1" fill="currentColor" />
                  <rect x="4" y="17" width="16" height="2" rx="1" fill="currentColor" />
                </svg>
                <span className="text-[15px] font-medium">List</span>
              </button>

              {/* Calendar Option */}
              <button
                onClick={() => {
                  onViewTypeChange('calendar');
                  setTimeout(() => onClose(), 300);
                }}
                className={clsx(
                  'rounded-xl p-5 text-center flex flex-col items-center gap-2 border-2 transition-all cursor-pointer',
                  viewType === 'calendar'
                    ? isDarkMode
                      ? 'bg-[rgba(0,122,255,0.2)] border-[#007AFF] text-[#007AFF]'
                      : 'bg-[rgba(0,122,255,0.12)] border-[#007AFF] text-[#007AFF]'
                    : isDarkMode
                      ? 'bg-[rgba(255,255,255,0.08)] border-transparent text-white hover:bg-[rgba(255,255,255,0.12)]'
                      : 'bg-[rgba(0,0,0,0.04)] border-transparent text-black hover:bg-[rgba(0,0,0,0.06)]'
                )}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <rect x="5" y="6" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="2" fill="none" />
                  <line x1="9" y1="4" x2="9" y2="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <line x1="15" y1="4" x2="15" y2="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <line x1="5" y1="10" x2="19" y2="10" stroke="currentColor" strokeWidth="2" />
                </svg>
                <span className="text-[15px] font-medium">Calendar</span>
              </button>
            </div>
          </div>

          {/* Filter Tab */}
          <div
            role="tabpanel"
            id="filter-panel"
            aria-labelledby="filter-tab"
            hidden={activeTab !== 'filter'}
          >
            <div
              className="text-[13px] uppercase tracking-wide mb-3 font-semibold"
              style={{
                color: isDarkMode ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.5)',
              }}
            >
              Category
            </div>
            <div className="grid grid-cols-3 gap-2">
              {/* All Option */}
              <button
                onClick={() => handleCategorySelect(null)}
                className={clsx(
                  'rounded-xl py-3 px-2 text-center text-sm font-medium transition-all border-2 cursor-pointer',
                  selectedCategory === null
                    ? isDarkMode
                      ? 'bg-[rgba(0,122,255,0.2)] border-[rgba(0,122,255,0.3)] text-[#007AFF]'
                      : 'bg-[rgba(0,122,255,0.12)] border-[rgba(0,122,255,0.4)] text-[#007AFF]'
                    : isDarkMode
                      ? 'bg-[rgba(255,255,255,0.08)] border-transparent text-white hover:bg-[rgba(255,255,255,0.12)]'
                      : 'bg-[rgba(0,0,0,0.04)] border-transparent text-black hover:bg-[rgba(0,0,0,0.06)]'
                )}
                data-category="all"
              >
                All
              </button>

              {/* Category Options */}
              {organizedCategories.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                const colors = getCategoryColors(cat.name, cat.color, isDarkMode);

                return (
                  <button
                    key={cat.id}
                    onClick={() => handleCategorySelect(cat.id)}
                    className={clsx(
                      'rounded-xl py-3 px-2 text-center text-sm font-medium transition-all border-2 cursor-pointer truncate',
                      isSelected
                        ? ''
                        : isDarkMode
                          ? 'bg-[rgba(255,255,255,0.08)] border-transparent text-white hover:bg-[rgba(255,255,255,0.12)]'
                          : 'bg-[rgba(0,0,0,0.04)] border-transparent text-black hover:bg-[rgba(0,0,0,0.06)]'
                    )}
                    style={isSelected ? {
                      backgroundColor: isDarkMode
                        ? colors.backgroundColor.replace('0.25', '0.2').replace('0.15', '0.2')
                        : colors.backgroundColor.replace('0.5', '0.15').replace('0.15', '0.15'),
                      color: colors.color,
                      borderColor: isDarkMode
                        ? `${colors.color}30`
                        : `${colors.color}40`,
                    } : undefined}
                    data-category={cat.name.toLowerCase()}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sort Tab */}
          <div
            role="tabpanel"
            id="sort-panel"
            aria-labelledby="sort-tab"
            hidden={activeTab !== 'sort'}
          >
            <div
              className="text-[13px] uppercase tracking-wide mb-3 font-semibold"
              style={{
                color: isDarkMode ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.5)',
              }}
            >
              Sort By
            </div>
            <div className="flex flex-col gap-2">
              {SORT_OPTIONS.map((option) => {
                const isSelected = sortMethod === option.value;
                return (
                  <button
                    key={option.value}
                    onClick={() => handleSortSelect(option.value)}
                    className={clsx(
                      'rounded-xl p-4 flex justify-between items-center transition-all border-2 cursor-pointer',
                      isSelected
                        ? isDarkMode
                          ? 'bg-[rgba(0,122,255,0.15)] border-[rgba(0,122,255,0.3)] text-[#007AFF]'
                          : 'bg-[rgba(0,122,255,0.1)] border-[rgba(0,122,255,0.4)] text-[#007AFF]'
                        : isDarkMode
                          ? 'bg-[rgba(255,255,255,0.08)] border-transparent text-white hover:bg-[rgba(255,255,255,0.12)]'
                          : 'bg-[rgba(0,0,0,0.04)] border-transparent text-black hover:bg-[rgba(0,0,0,0.06)]'
                    )}
                  >
                    <span className="text-[15px] font-medium">{option.label}</span>
                    <span
                      className="text-lg font-semibold transition-opacity"
                      style={{
                        opacity: isSelected ? 1 : 0,
                        color: '#007AFF',
                      }}
                    >
                      ✓
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );

  if (typeof window === 'undefined') return null;
  return createPortal(sheetContent, document.body);
}

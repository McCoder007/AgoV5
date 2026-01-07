'use client';

import React, { useRef, useEffect } from 'react';
import { MoreVertical, Trash2 } from 'lucide-react';

interface ThreeDotMenuProps {
    isOpen: boolean;
    onToggle: () => void;
    onDelete: () => void;
}

export function ThreeDotMenu({ isOpen, onToggle, onDelete }: ThreeDotMenuProps) {
    const menuRef = useRef<HTMLDivElement>(null);

    // Close menu when clicking outside
    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                onToggle();
            }
        };

        // Close on Escape key
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onToggle();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen, onToggle]);

    return (
        <div ref={menuRef} className="relative">
            {/* Three-dot button */}
            <button
                type="button"
                onClick={onToggle}
                aria-label="More options"
                aria-expanded={isOpen}
                aria-haspopup="true"
                className={`
          w-10 h-10 rounded-full flex items-center justify-center
          transition-colors duration-200
          ${isOpen
                        ? 'bg-[#e5e5ea] dark:bg-[#3a4152]'
                        : 'bg-[#f5f7fa] dark:bg-[#2a3142] hover:bg-[#e5e5ea] dark:hover:bg-[#3a4152]'
                    }
        `}
            >
                <MoreVertical size={20} className="text-[#8e8e93]" />
            </button>

            {/* Dropdown menu */}
            {isOpen && (
                <div
                    role="menu"
                    className="
            absolute top-12 right-0 z-50
            min-w-[200px] p-2
            bg-white dark:bg-[#1e2530] rounded-xl
            shadow-[0_4px_20px_rgba(0,0,0,0.15)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)]
            animate-in fade-in zoom-in-95 duration-200
          "
                >
                    <button
                        type="button"
                        role="menuitem"
                        onClick={onDelete}
                        className="
              w-full flex items-center gap-3 px-4 py-3 rounded-lg
              text-left text-[16px] font-medium text-red-500
              transition-colors duration-200
              hover:bg-red-50 dark:hover:bg-red-500/10
            "
                    >
                        <Trash2 size={20} />
                        Delete Item
                    </button>
                </div>
            )}
        </div>
    );
}

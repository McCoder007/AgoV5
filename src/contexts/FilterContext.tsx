'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

interface FilterContextType {
  isFilterSheetOpen: boolean;
  isSortSheetOpen: boolean;
  isSettingsSheetOpen: boolean;
  isNewItemSheetOpen: boolean;
  isSmartMenuOpen: boolean;
  openFilterSheet: () => void;
  openSortSheet: () => void;
  openSettingsSheet: () => void;
  openNewItemSheet: () => void;
  openSmartMenu: () => void;
  closeFilterSheet: () => void;
  closeSortSheet: () => void;
  closeSettingsSheet: () => void;
  closeNewItemSheet: () => void;
  closeSmartMenu: () => void;
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export function FilterProvider({ children }: { children: ReactNode }) {
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [isSortSheetOpen, setIsSortSheetOpen] = useState(false);
  const [isSettingsSheetOpen, setIsSettingsSheetOpen] = useState(false);
  const [isNewItemSheetOpen, setIsNewItemSheetOpen] = useState(false);
  const [isSmartMenuOpen, setIsSmartMenuOpen] = useState(false);

  return (
    <FilterContext.Provider
      value={{
        isFilterSheetOpen,
        isSortSheetOpen,
        isSettingsSheetOpen,
        isNewItemSheetOpen,
        isSmartMenuOpen,
        openFilterSheet: () => {
          setIsSortSheetOpen(false);
          setIsSettingsSheetOpen(false);
          setIsNewItemSheetOpen(false);
          setIsSmartMenuOpen(false);
          setIsFilterSheetOpen(prev => !prev); // Toggle
        },
        openSortSheet: () => {
          setIsFilterSheetOpen(false);
          setIsSettingsSheetOpen(false);
          setIsNewItemSheetOpen(false);
          setIsSmartMenuOpen(false);
          setIsSortSheetOpen(prev => !prev); // Toggle
        },
        openSettingsSheet: () => {
          setIsFilterSheetOpen(false);
          setIsSortSheetOpen(false);
          setIsNewItemSheetOpen(false);
          setIsSmartMenuOpen(false);
          setIsSettingsSheetOpen(true);
        },
        openNewItemSheet: () => {
          setIsFilterSheetOpen(false);
          setIsSortSheetOpen(false);
          setIsSettingsSheetOpen(false);
          setIsSmartMenuOpen(false);
          setIsNewItemSheetOpen(true);
        },
        openSmartMenu: () => {
          setIsFilterSheetOpen(false);
          setIsSortSheetOpen(false);
          setIsSettingsSheetOpen(false);
          setIsNewItemSheetOpen(false);
          setIsSmartMenuOpen(true);
        },
        closeFilterSheet: () => {
          setIsFilterSheetOpen(false);
        },
        closeSortSheet: () => {
          setIsSortSheetOpen(false);
        },
        closeSettingsSheet: () => {
          setIsSettingsSheetOpen(false);
        },
        closeNewItemSheet: () => {
          setIsNewItemSheetOpen(false);
        },
        closeSmartMenu: () => {
          setIsSmartMenuOpen(false);
        },
      }}
    >
      {children}
    </FilterContext.Provider>
  );
}

export function useFilter() {
  const context = useContext(FilterContext);
  if (context === undefined) {
    throw new Error('useFilter must be used within a FilterProvider');
  }
  return context;
}


'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

interface FilterContextType {
  isFilterSheetOpen: boolean;
  isSortSheetOpen: boolean;
  isNewItemSheetOpen: boolean;
  isConsolidatedMenuOpen: boolean;
  openFilterSheet: () => void;
  openSortSheet: () => void;
  openNewItemSheet: () => void;
  openConsolidatedMenu: () => void;
  closeFilterSheet: () => void;
  closeSortSheet: () => void;
  closeNewItemSheet: () => void;
  closeConsolidatedMenu: () => void;
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export function FilterProvider({ children }: { children: ReactNode }) {
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [isSortSheetOpen, setIsSortSheetOpen] = useState(false);
  const [isNewItemSheetOpen, setIsNewItemSheetOpen] = useState(false);
  const [isConsolidatedMenuOpen, setIsConsolidatedMenuOpen] = useState(false);

  return (
    <FilterContext.Provider
      value={{
        isFilterSheetOpen,
        isSortSheetOpen,
        isNewItemSheetOpen,
        isConsolidatedMenuOpen,
        openFilterSheet: () => {
          setIsSortSheetOpen(false);
          setIsNewItemSheetOpen(false);
          setIsConsolidatedMenuOpen(false);
          setIsFilterSheetOpen(prev => !prev); // Toggle
        },
        openSortSheet: () => {
          setIsFilterSheetOpen(false);
          setIsNewItemSheetOpen(false);
          setIsConsolidatedMenuOpen(false);
          setIsSortSheetOpen(prev => !prev); // Toggle
        },
        openNewItemSheet: () => {
          setIsFilterSheetOpen(false);
          setIsSortSheetOpen(false);
          setIsConsolidatedMenuOpen(false);
          setIsNewItemSheetOpen(true);
        },
        openConsolidatedMenu: () => {
          setIsFilterSheetOpen(false);
          setIsSortSheetOpen(false);
          setIsNewItemSheetOpen(false);
          setIsConsolidatedMenuOpen(true);
        },
        closeFilterSheet: () => {
          setIsFilterSheetOpen(false);
        },
        closeSortSheet: () => {
          setIsSortSheetOpen(false);
        },
        closeNewItemSheet: () => {
          setIsNewItemSheetOpen(false);
        },
        closeConsolidatedMenu: () => {
          setIsConsolidatedMenuOpen(false);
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

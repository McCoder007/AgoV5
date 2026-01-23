import { useState, useEffect, useMemo } from 'react';
import { Category } from '@/lib/types';
import { KEYWORD_MAP } from '@/lib/categoryConstants';
import { isMatch } from '@/lib/fuzzyMatch';

interface SmartCategoryState {
  selectedCategory: Category | null;
  selectedIcon: string;
  hasManualSelection: boolean;
}

/**
 * Find the best matching category based on item name keywords
 * Uses priority-based matching with fuzzy tolerance
 */
function findBestMatch(itemName: string, categories: Category[]): Category | null {
  if (!itemName.trim()) return null;
  
  const words = itemName.toLowerCase().split(/\s+/);
  const matches: Array<{ category: Category; priority: number; keyword: string }> = [];
  
  // Check each word against all keywords
  for (const word of words) {
    for (const [categoryId, data] of Object.entries(KEYWORD_MAP)) {
      const matchedKeyword = data.keywords.find(kw => isMatch(word, kw));
      
      if (matchedKeyword) {
        // Try to find category by name (case-insensitive)
        const category = categories.find(c => 
          c.name.toLowerCase() === categoryId
        );
        if (category) {
          matches.push({
            category,
            priority: data.priority,
            keyword: matchedKeyword
          });
        }
      }
    }
  }
  
  if (matches.length === 0) return null;
  if (matches.length === 1) return matches[0].category;
  
  // Sort by priority (lower = better), then by keyword length (longer = more specific)
  matches.sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority;
    return b.keyword.length - a.keyword.length;
  });
  
  return matches[0].category;
}

/**
 * Hook for smart category and icon selection with auto-matching
 * 
 * @param itemName - The item name to match against keywords
 * @param categories - Available categories
 * @returns Smart category state and handlers
 */
export function useSmartCategory(itemName: string, categories: Category[]) {
  const [state, setState] = useState<SmartCategoryState>({
    selectedCategory: null,
    selectedIcon: 'ph:list-bullets-fill', // Generic default
    hasManualSelection: false
  });
  
  const [shouldAnimate, setShouldAnimate] = useState(false);
  
  // Auto-selection logic (debounced)
  useEffect(() => {
    // Skip if user has manually selected
    if (state.hasManualSelection) return;
    
    // Debounce: Wait 500ms after user stops typing
    const timer = setTimeout(() => {
      const match = findBestMatch(itemName, categories);
      
      if (match && match.id !== state.selectedCategory?.id) {
        setState(prev => ({
          ...prev,
          selectedCategory: match,
          selectedIcon: match.icon || 'ph:list-bullets-fill'
        }));
        
        // Trigger glow animation
        setShouldAnimate(true);
        setTimeout(() => setShouldAnimate(false), 600);
      }
    }, 500);
    
    return () => clearTimeout(timer);
  }, [itemName, state.hasManualSelection, state.selectedCategory?.id, categories]);
  
  // Reset flag when input is completely cleared
  useEffect(() => {
    if (itemName === '') {
      setState(prev => ({
        ...prev,
        hasManualSelection: false
      }));
    }
  }, [itemName]);
  
  const selectCategory = (category: Category) => {
    setState({
      selectedCategory: category,
      selectedIcon: category.icon || 'ph:list-bullets-fill', // Reset to category default
      hasManualSelection: true
    });
  };
  
  const selectIcon = (icon: string) => {
    setState(prev => ({
      ...prev,
      selectedIcon: icon, // Change only icon, preserve category
      hasManualSelection: true
    }));
  };
  
  const reset = () => {
    setState({
      selectedCategory: null,
      selectedIcon: 'ph:list-bullets-fill',
      hasManualSelection: false
    });
  };
  
  return {
    selectedCategory: state.selectedCategory,
    selectedIcon: state.selectedIcon,
    shouldAnimate,
    selectCategory,
    selectIcon,
    hasManualSelection: state.hasManualSelection,
    reset
  };
}

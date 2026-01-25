import { useState, useEffect, useCallback } from 'react';
import { Category } from '@/lib/types';
import { KEYWORD_MAP } from '@/lib/categoryConstants';
import { isExactWordMatch, isStartsOrEndsWith, isFuzzyMatch } from '@/lib/fuzzyMatch';

interface SmartCategoryState {
  selectedCategory: Category | null;
  selectedIcon: string;
  hasManualSelection: boolean;
}

// ============================================================================
// Category History (localStorage-based learning)
// ============================================================================

const HISTORY_KEY = 'smart_category_history';

/**
 * Get the category history from localStorage
 * @returns Record mapping lowercase item names to category IDs
 */
function getHistory(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Save the category history to localStorage
 */
function setHistory(history: Record<string, string>): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    // Silently fail if localStorage is unavailable
  }
}

// ============================================================================
// Scoring System
// ============================================================================

// Point values for different match types
const SCORE_EXACT_WORD = 10;
const SCORE_STARTS_ENDS = 5;
const SCORE_FUZZY = 2;

/**
 * Find the best matching category based on item name keywords.
 * Uses a scoring system with history-based learning.
 * 
 * Priority order:
 * 1. Exact match from history (user previously selected this category)
 * 2. Cumulative score from keyword matching
 * 3. Priority field as tiebreaker
 */
function findBestMatch(itemName: string, categories: Category[]): Category | null {
  const normalizedName = itemName.toLowerCase().trim();
  if (!normalizedName) return null;
  
  // 1. Check history FIRST (max confidence - user explicitly chose this before)
  const history = getHistory();
  const historyCategoryId = history[normalizedName];
  if (historyCategoryId) {
    const historyMatch = categories.find(c => c.id === historyCategoryId);
    if (historyMatch) return historyMatch;
  }
  
  // 2. Score each category based on keyword matches
  const words = normalizedName.split(/\s+/);
  const scores: Map<string, { score: number; priority: number }> = new Map();
  
  for (const [categoryId, data] of Object.entries(KEYWORD_MAP)) {
    let totalScore = 0;
    
    for (const word of words) {
      for (const keyword of data.keywords) {
        // Check match types in order of specificity (highest points first)
        if (isExactWordMatch(word, keyword)) {
          totalScore += SCORE_EXACT_WORD;
        } else if (isStartsOrEndsWith(word, keyword)) {
          totalScore += SCORE_STARTS_ENDS;
        } else if (isFuzzyMatch(word, keyword)) {
          totalScore += SCORE_FUZZY;
        }
      }
    }
    
    if (totalScore > 0) {
      scores.set(categoryId, { score: totalScore, priority: data.priority });
    }
  }
  
  // 3. Find winner (highest score wins, priority as tiebreaker)
  let winner: { id: string; score: number; priority: number } | null = null;
  
  for (const [id, { score, priority }] of scores) {
    if (!winner || 
        score > winner.score || 
        (score === winner.score && priority < winner.priority)) {
      winner = { id, score, priority };
    }
  }
  
  if (!winner) return null;
  
  // Find the category by matching the categoryId from KEYWORD_MAP to category name
  return categories.find(c => c.name.toLowerCase() === winner!.id) || null;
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
  
  /**
   * Learn from user's category selection.
   * Call this when the user submits the form to remember their choice.
   * 
   * @param itemName - The item name (will be normalized to lowercase)
   * @param categoryId - The category ID the user selected
   */
  const learnCategory = useCallback((itemName: string, categoryId: string) => {
    const normalizedName = itemName.toLowerCase().trim();
    if (!normalizedName || !categoryId) return;
    
    const history = getHistory();
    history[normalizedName] = categoryId;
    setHistory(history);
  }, []);
  
  return {
    selectedCategory: state.selectedCategory,
    selectedIcon: state.selectedIcon,
    shouldAnimate,
    selectCategory,
    selectIcon,
    hasManualSelection: state.hasManualSelection,
    reset,
    learnCategory
  };
}

/**
 * Calculate Levenshtein distance between two strings
 * Returns the minimum number of single-character edits needed to transform one string into another
 */
export function levenshtein(a: string, b: string): number {
  const matrix: number[][] = [];
  
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,      // insertion
          matrix[i - 1][j] + 1       // deletion
        );
      }
    }
  }
  
  return matrix[b.length][a.length];
}

/**
 * Check if input matches keyword as a distinct word using word boundaries.
 * This prevents false positives like "car" matching "career".
 * 
 * @example
 * isExactWordMatch("car", "car") // true
 * isExactWordMatch("car", "career") // false
 * isExactWordMatch("oil", "oil change") // true
 */
export function isExactWordMatch(input: string, keyword: string): boolean {
  const inputLower = input.toLowerCase();
  const keywordLower = keyword.toLowerCase();
  
  // Direct equality check (most common case)
  if (inputLower === keywordLower) {
    return true;
  }
  
  // Check if input appears as a whole word within the keyword
  // (e.g., "oil" in "oil change")
  const wordBoundaryRegex = new RegExp(`\\b${escapeRegex(inputLower)}\\b`);
  return wordBoundaryRegex.test(keywordLower);
}

/**
 * Check if input starts or ends with the keyword (or vice versa).
 * Useful for partial matches like "air" in "airfilter".
 * 
 * @example
 * isStartsOrEndsWith("air", "airfilter") // true
 * isStartsOrEndsWith("filter", "airfilter") // true
 * isStartsOrEndsWith("car", "career") // false (handled by min length check)
 */
export function isStartsOrEndsWith(input: string, keyword: string): boolean {
  const inputLower = input.toLowerCase();
  const keywordLower = keyword.toLowerCase();
  
  // Skip if input is too short (avoid false positives like "car" in "career")
  if (inputLower.length < 3) {
    return false;
  }
  
  // Input starts/ends with keyword
  if (inputLower.startsWith(keywordLower) || inputLower.endsWith(keywordLower)) {
    return true;
  }
  
  // Keyword starts/ends with input
  if (keywordLower.startsWith(inputLower) || keywordLower.endsWith(inputLower)) {
    return true;
  }
  
  return false;
}

/**
 * Check if input matches keyword with fuzzy (Levenshtein) tolerance.
 * Tolerance is based on keyword length:
 * - <= 3 chars: exact match only (distance = 0)
 * - <= 6 chars: 1 character difference allowed
 * - > 6 chars: 2 character differences allowed
 * 
 * @example
 * isFuzzyMatch("vacine", "vaccine") // true (1 char difference)
 * isFuzzyMatch("car", "cat") // false (too short for tolerance)
 */
export function isFuzzyMatch(input: string, keyword: string): boolean {
  const inputLower = input.toLowerCase();
  const keywordLower = keyword.toLowerCase();
  
  // Skip exact matches (handled by isExactWordMatch)
  if (inputLower === keywordLower) {
    return false;
  }
  
  const distance = levenshtein(inputLower, keywordLower);
  
  // Tolerance based on keyword length
  if (keyword.length <= 3) {
    return distance === 0; // Exact match only for short words
  }
  if (keyword.length <= 6) {
    return distance === 1; // Allow 1 char difference (not 0, that's exact)
  }
  return distance > 0 && distance <= 2; // Allow 1-2 char differences for longer words
}

/**
 * Legacy function for backwards compatibility.
 * Combines all match types for simple boolean check.
 * @deprecated Use isExactWordMatch, isStartsOrEndsWith, or isFuzzyMatch instead
 */
export function isMatch(input: string, keyword: string): boolean {
  return isExactWordMatch(input, keyword) || 
         isStartsOrEndsWith(input, keyword) || 
         isFuzzyMatch(input, keyword);
}

/**
 * Escape special regex characters in a string
 */
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

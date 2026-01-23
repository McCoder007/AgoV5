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
 * Check if input matches keyword with fuzzy tolerance
 * - Exact substring match (highest priority)
 * - Levenshtein distance tolerance based on keyword length:
 *   - <= 3 chars: exact match only
 *   - <= 6 chars: 1 character difference allowed
 *   - > 6 chars: 2 character differences allowed
 */
export function isMatch(input: string, keyword: string): boolean {
  const inputLower = input.toLowerCase();
  const keywordLower = keyword.toLowerCase();
  
  // Exact substring match (highest priority)
  if (keywordLower.includes(inputLower) || inputLower.includes(keywordLower)) {
    return true;
  }
  
  const distance = levenshtein(inputLower, keywordLower);
  
  // Tolerance based on keyword length
  if (keyword.length <= 3) {
    return distance === 0; // Exact match only
  }
  if (keyword.length <= 6) {
    return distance <= 1;  // 1 character difference
  }
  return distance <= 2; // 2 character differences for longer words
}

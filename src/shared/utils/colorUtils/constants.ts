/**
 * Color constants and predefined color variants
 */

/**
 * Category color variants - 16 semantic colors with proper bg/text for light and dark modes
 * Maps text color hex (what's stored in cat.color) to full color definitions
 */
export const CATEGORY_COLOR_VARIANTS: Record<string, { textColor: string; dark: { bg: string; text: string }; light: { bg: string; text: string } }> = {
  '#5EEAD4': { // Teal
    textColor: '#5EEAD4',
    dark: { bg: 'rgba(94, 234, 212, 0.2)', text: '#5EEAD4' },
    light: { bg: 'rgba(204, 251, 241, 0.5)', text: '#0D9488' }
  },
  '#6EE7B7': { // Emerald
    textColor: '#6EE7B7',
    dark: { bg: 'rgba(110, 231, 183, 0.2)', text: '#6EE7B7' },
    light: { bg: 'rgba(209, 250, 229, 0.5)', text: '#059669' }
  },
  '#7DD3FC': { // Sky Blue
    textColor: '#7DD3FC',
    dark: { bg: 'rgba(125, 211, 252, 0.2)', text: '#7DD3FC' },
    light: { bg: 'rgba(224, 242, 254, 0.5)', text: '#0284C7' }
  },
  '#C4B5FD': { // Purple
    textColor: '#C4B5FD',
    dark: { bg: 'rgba(196, 181, 253, 0.2)', text: '#C4B5FD' },
    light: { bg: 'rgba(237, 233, 254, 0.5)', text: '#7C3AED' }
  },
  '#FDA4AF': { // Rose
    textColor: '#FDA4AF',
    dark: { bg: 'rgba(253, 164, 175, 0.2)', text: '#FDA4AF' },
    light: { bg: 'rgba(255, 228, 230, 0.5)', text: '#E11D48' }
  },
  '#FCD34D': { // Amber
    textColor: '#FCD34D',
    dark: { bg: 'rgba(252, 211, 77, 0.2)', text: '#FCD34D' },
    light: { bg: 'rgba(254, 243, 199, 0.5)', text: '#D97706' }
  },
  '#FDBA74': { // Coral
    textColor: '#FDBA74',
    dark: { bg: 'rgba(253, 186, 116, 0.2)', text: '#FDBA74' },
    light: { bg: 'rgba(255, 237, 213, 0.5)', text: '#F97316' }
  },
  '#A5B4FC': { // Indigo
    textColor: '#A5B4FC',
    dark: { bg: 'rgba(165, 180, 252, 0.2)', text: '#A5B4FC' },
    light: { bg: 'rgba(224, 231, 255, 0.5)', text: '#4F46E5' }
  },
  '#67E8F9': { // Cyan
    textColor: '#67E8F9',
    dark: { bg: 'rgba(103, 232, 249, 0.2)', text: '#67E8F9' },
    light: { bg: 'rgba(207, 250, 254, 0.5)', text: '#0891B2' }
  },
  '#BEF264': { // Lime
    textColor: '#BEF264',
    dark: { bg: 'rgba(190, 242, 100, 0.2)', text: '#BEF264' },
    light: { bg: 'rgba(236, 252, 203, 0.5)', text: '#65A30D' }
  },
  '#E879F9': { // Fuchsia
    textColor: '#E879F9',
    dark: { bg: 'rgba(232, 121, 249, 0.2)', text: '#E879F9' },
    light: { bg: 'rgba(245, 208, 254, 0.5)', text: '#C026D3' }
  },
  '#FCA5A5': { // Red
    textColor: '#FCA5A5',
    dark: { bg: 'rgba(252, 165, 165, 0.2)', text: '#FCA5A5' },
    light: { bg: 'rgba(254, 226, 226, 0.5)', text: '#DC2626' }
  },
  '#CBD5E1': { // Slate
    textColor: '#CBD5E1',
    dark: { bg: 'rgba(203, 213, 225, 0.2)', text: '#CBD5E1' },
    light: { bg: 'rgba(226, 232, 240, 0.5)', text: '#475569' }
  },
  '#10B981': { // Mint
    textColor: '#10B981',
    dark: { bg: 'rgba(110, 231, 183, 0.2)', text: '#6EE7B7' },
    light: { bg: 'rgba(209, 250, 229, 0.5)', text: '#10B981' }
  },
  '#8B5CF6': { // Violet
    textColor: '#8B5CF6',
    dark: { bg: 'rgba(196, 181, 253, 0.2)', text: '#C4B5FD' },
    light: { bg: 'rgba(237, 233, 254, 0.5)', text: '#8B5CF6' }
  },
  '#B45309': { // Bronze
    textColor: '#B45309',
    dark: { bg: 'rgba(252, 211, 77, 0.2)', text: '#FCD34D' },
    light: { bg: 'rgba(254, 215, 170, 0.5)', text: '#B45309' }
  }
};

/**
 * Semantic color mapping for category pills
 * Maps category names to predefined colors for consistent appearance
 */
export const SEMANTIC_COLORS: Record<string, { dark: { bg: string; text: string }; light: { bg: string; text: string } }> = {
  car: {
    dark: { bg: 'rgba(0, 204, 168, 0.2)', text: '#00CCA8' },
    light: { bg: 'rgba(0, 143, 122, 0.15)', text: '#006B5C' }
  },
  personal: {
    dark: { bg: 'rgba(0, 232, 140, 0.2)', text: '#00E88C' },
    light: { bg: 'rgba(0, 170, 112, 0.15)', text: '#008555' }
  },
  home: {
    dark: { bg: 'rgba(91, 159, 255, 0.2)', text: '#5B9FFF' },
    light: { bg: 'rgba(48, 108, 196, 0.15)', text: '#285399' }
  },
  test4: {
    dark: { bg: 'rgba(167, 139, 250, 0.2)', text: '#A78BFA' },
    light: { bg: 'rgba(109, 72, 196, 0.15)', text: '#543A99' }
  },
  test5: {
    dark: { bg: 'rgba(244, 114, 182, 0.2)', text: '#F472B6' },
    light: { bg: 'rgba(196, 56, 122, 0.15)', text: '#992B5F' }
  }
};

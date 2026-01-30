/**
 * Color utilities barrel export
 */

// Conversions
export { hexToRgb, getLuminance } from './conversions';

// Adjustments
export { darkenColor, lightenColor, adjustBrightness } from './adjustments';

// Accessibility
export {
  getContrastRatio,
  adjustColorForDarkMode,
  adjustColorForDarkText,
  adjustColorForLightText,
  getContrastColor,
  ensureAccessibleContrast
} from './accessibility';

// Category Colors
export {
  findColorVariant,
  getCategoryStyles,
  getCategoryPillClasses,
  getSemanticCategoryColors,
  getCategoryColors,
  getSquircleBackground,
  getSquircleIconColor
} from './categoryColors';

// Constants
export { CATEGORY_COLOR_VARIANTS, SEMANTIC_COLORS } from './constants';

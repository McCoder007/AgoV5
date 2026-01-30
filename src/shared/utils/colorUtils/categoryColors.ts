/**
 * Category color utilities
 */

import { hexToRgb } from './conversions';
import { adjustColorForDarkText, adjustColorForLightText } from './accessibility';
import { CATEGORY_COLOR_VARIANTS, SEMANTIC_COLORS } from './constants';

/**
 * Find a color variant by any of its text colors (dark or light mode)
 */
export function findColorVariant(color: string): typeof CATEGORY_COLOR_VARIANTS[string] | null {
  if (CATEGORY_COLOR_VARIANTS[color]) {
    return CATEGORY_COLOR_VARIANTS[color];
  }

  for (const variant of Object.values(CATEGORY_COLOR_VARIANTS)) {
    if (variant.dark.text === color || variant.light.text === color) {
      return variant;
    }
  }

  return null;
}

/**
 * Get inline styles for category pills with proper contrast
 */
export function getCategoryStyles(
  color: string | undefined,
  isDark: boolean
): { backgroundColor: string; color: string } {
  const defaultColor = '#6B7280';
  const baseColor = color || defaultColor;

  const variant = findColorVariant(baseColor);
  if (variant) {
    const modeColors = isDark ? variant.dark : variant.light;
    return {
      backgroundColor: modeColors.bg,
      color: modeColors.text
    };
  }

  if (isDark) {
    const textColor = adjustColorForDarkText(baseColor);
    return {
      backgroundColor: baseColor + '26', // 15% opacity
      color: textColor,
    };
  }

  const textColor = adjustColorForLightText(baseColor);
  return {
    backgroundColor: baseColor + '20', // ~12% opacity
    color: textColor,
  };
}

/**
 * Get Tailwind-compatible classes for category pills
 */
export function getCategoryPillClasses(
  color: string | undefined,
  isDark: boolean,
  isSelected: boolean = false
): { className: string; style: { backgroundColor: string; color: string; borderColor: string } } {
  const styles = getCategoryStyles(color, isDark);

  const baseClasses =
    'flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors border';

  const selectedClasses = isSelected
    ? 'shadow-md'
    : 'bg-transparent hover:opacity-90';

  return {
    className: `${baseClasses} ${selectedClasses}`,
    style: {
      backgroundColor: styles.backgroundColor,
      color: styles.color,
      borderColor: styles.backgroundColor,
    },
  };
}

/**
 * Get semantic colors for a category based on its name
 */
export function getSemanticCategoryColors(
  categoryName: string,
  isDark: boolean
): { backgroundColor: string; color: string } {
  const normalizedName = categoryName.toLowerCase().trim();
  const colors = SEMANTIC_COLORS[normalizedName];

  if (colors) {
    const modeColors = isDark ? colors.dark : colors.light;
    return {
      backgroundColor: modeColors.bg,
      color: modeColors.text
    };
  }

  if (isDark) {
    return {
      backgroundColor: '#1F2937',
      color: '#9CA3AF'
    };
  } else {
    return {
      backgroundColor: '#F3F4F6',
      color: '#6B7280'
    };
  }
}

/**
 * Get category colors with priority: Custom Color > Semantic Color > Gray Fallback
 */
export function getCategoryColors(
  categoryName: string,
  customColor: string | undefined,
  isDark: boolean
): { backgroundColor: string; color: string } {
  if (customColor) {
    return getCategoryStyles(customColor, isDark);
  }

  return getSemanticCategoryColors(categoryName, isDark);
}

/**
 * Get squircle background color with 20% opacity for icon containers
 */
export function getSquircleBackground(
  categoryName: string,
  customColor: string | undefined,
  isDark: boolean
): { backgroundColor: string } {
  const colors = getCategoryColors(categoryName, customColor, isDark);
  const rgb = hexToRgb(colors.color);

  if (rgb) {
    return {
      backgroundColor: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.2)`
    };
  }

  return {
    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
  };
}

/**
 * Get icon color at full opacity for squircle icons
 */
export function getSquircleIconColor(
  categoryName: string,
  customColor: string | undefined,
  isDark: boolean
): { color: string } {
  const colors = getCategoryColors(categoryName, customColor, isDark);
  return {
    color: colors.color
  };
}

/**
 * Color accessibility utilities
 */

import { hexToRgb, getLuminance } from './conversions';
import { adjustBrightness } from './adjustments';

/**
 * Calculate WCAG contrast ratio between two colors
 */
export function getContrastRatio(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);

  if (!rgb1 || !rgb2) return 1;

  const lum1 = getLuminance(rgb1.r, rgb1.g, rgb1.b);
  const lum2 = getLuminance(rgb2.r, rgb2.g, rgb2.b);

  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Adjust color for dark mode to ensure at least 6:1 contrast ratio with white text
 */
export function adjustColorForDarkMode(color: string): string {
  const WHITE = '#FFFFFF';
  const MIN_CONTRAST = 6.0;

  const whiteOnColorContrast = getContrastRatio(WHITE, color);
  if (whiteOnColorContrast >= MIN_CONTRAST) {
    return color;
  }

  let minFactor = 0.1;
  let maxFactor = 1.0;
  let bestColor = color;

  for (let i = 0; i < 12; i++) {
    const brightnessFactor = (minFactor + maxFactor) / 2;
    const adjustedColor = adjustBrightness(color, brightnessFactor);
    const contrast = getContrastRatio(WHITE, adjustedColor);

    if (contrast >= MIN_CONTRAST) {
      bestColor = adjustedColor;
      minFactor = brightnessFactor;
    } else {
      maxFactor = brightnessFactor;
    }
  }

  return bestColor;
}

/**
 * Adjust color for dark mode text (on dark background)
 */
export function adjustColorForDarkText(color: string): string {
  const DARK_BG = '#0a0a0a';
  const MIN_CONTRAST = 6.0;

  const colorOnDarkContrast = getContrastRatio(color, DARK_BG);
  if (colorOnDarkContrast >= MIN_CONTRAST) {
    return color;
  }

  let minFactor = 1.0;
  let maxFactor = 4.0;
  let bestColor = color;

  for (let i = 0; i < 12; i++) {
    const brightnessFactor = (minFactor + maxFactor) / 2;
    const adjustedColor = adjustBrightness(color, brightnessFactor);
    const contrast = getContrastRatio(adjustedColor, DARK_BG);

    if (contrast >= MIN_CONTRAST) {
      bestColor = adjustedColor;
      maxFactor = brightnessFactor;
    } else {
      minFactor = brightnessFactor;
    }
  }

  return bestColor;
}

/**
 * Adjust color for light mode text (on white/light background)
 */
export function adjustColorForLightText(color: string): string {
  const LIGHT_BG = '#FFFFFF';
  const MIN_CONTRAST = 4.5;

  const colorOnLightContrast = getContrastRatio(color, LIGHT_BG);
  if (colorOnLightContrast >= MIN_CONTRAST) {
    return color;
  }

  let minFactor = 0.1;
  let maxFactor = 1.0;
  let bestColor = color;

  for (let i = 0; i < 12; i++) {
    const brightnessFactor = (minFactor + maxFactor) / 2;
    const adjustedColor = adjustBrightness(color, brightnessFactor);
    const contrast = getContrastRatio(adjustedColor, LIGHT_BG);

    if (contrast >= MIN_CONTRAST) {
      bestColor = adjustedColor;
      minFactor = brightnessFactor;
    } else {
      maxFactor = brightnessFactor;
    }
  }

  return bestColor;
}

/**
 * Get the best text color (white or black) for a background color
 */
export function getContrastColor(
  backgroundColor: string,
  isDark: boolean
): 'white' | 'black' {
  const WHITE = '#FFFFFF';
  const BLACK = '#000000';

  if (isDark) {
    const adjustedColor = adjustColorForDarkMode(backgroundColor);
    const whiteContrast = getContrastRatio(WHITE, adjustedColor);
    return whiteContrast >= 3 ? 'white' : 'black';
  }

  const whiteContrast = getContrastRatio(WHITE, backgroundColor);
  const blackContrast = getContrastRatio(BLACK, backgroundColor);

  if (blackContrast >= 4.5) return 'black';
  if (whiteContrast >= 4.5) return 'white';

  return blackContrast > whiteContrast ? 'black' : 'white';
}

/**
 * Verify if contrast meets accessibility standards
 */
export function ensureAccessibleContrast(
  bgColor: string,
  textColor: 'white' | 'black',
  isDark: boolean
): boolean {
  const WHITE = '#FFFFFF';
  const BLACK = '#000000';
  const MIN_CONTRAST_LIGHT = 4.5;
  const MIN_CONTRAST_DARK = 6.0;

  const minContrast = isDark ? MIN_CONTRAST_DARK : MIN_CONTRAST_LIGHT;
  const textHex = textColor === 'white' ? WHITE : BLACK;

  const colorToCheck = isDark ? adjustColorForDarkMode(bgColor) : bgColor;
  const contrast = getContrastRatio(textHex, colorToCheck);

  return contrast >= minContrast;
}

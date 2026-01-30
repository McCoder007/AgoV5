/**
 * Color adjustment utilities
 */

import { hexToRgb } from './conversions';

/**
 * Darken a color by mixing it with black
 */
export function darkenColor(color: string, amount: number): string {
  const rgb = hexToRgb(color);
  if (!rgb) return color;

  const r = Math.max(0, Math.floor(rgb.r * (1 - amount)));
  const g = Math.max(0, Math.floor(rgb.g * (1 - amount)));
  const b = Math.max(0, Math.floor(rgb.b * (1 - amount)));

  return `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * Lighten a color by mixing it with white
 */
export function lightenColor(color: string, amount: number): string {
  const rgb = hexToRgb(color);
  if (!rgb) return color;

  const r = Math.min(255, Math.floor(rgb.r + (255 - rgb.r) * amount));
  const g = Math.min(255, Math.floor(rgb.g + (255 - rgb.g) * amount));
  const b = Math.min(255, Math.floor(rgb.b + (255 - rgb.b) * amount));

  return `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * Adjust brightness while preserving saturation and hue
 * This maintains color vibrancy better than simple darkening/lightening
 * factor > 1 lightens, factor < 1 darkens
 */
export function adjustBrightness(color: string, factor: number): string {
  const rgb = hexToRgb(color);
  if (!rgb) return color;

  // Convert to HSL-like adjustment: reduce/increase brightness while maintaining relative RGB ratios
  const r = Math.max(0, Math.min(255, Math.floor(rgb.r * factor)));
  const g = Math.max(0, Math.min(255, Math.floor(rgb.g * factor)));
  const b = Math.max(0, Math.min(255, Math.floor(rgb.b * factor)));

  // If we are lightening and one component hits 255, we need to blend with white to maintain hue as much as possible
  if (factor > 1.0 && (r === 255 || g === 255 || b === 255)) {
    const blendAmount = (factor - 1.0) * 0.5;
    return lightenColor(color, blendAmount);
  }

  return `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}

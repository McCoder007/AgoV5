/**
 * Icon system configuration
 * Defines bundled icon sets, API endpoints, and caching strategies
 */

export const BUNDLED_ICON_SETS = ['ph', 'mdi', 'lucide'] as const;

export const ICONIFY_API_BASE = 'https://api.iconify.design';

export const CACHE_KEY_PREFIX = 'iconify_cache_';
export const CUSTOM_ICONS_KEY = 'custom_selected_icons';
export const SEARCH_CACHE_KEY = 'iconify_search_cache';

export const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
export const MAX_CACHE_SIZE = 100; // Maximum number of cached icons
export const MAX_RECENT_ICONS = 50; // Maximum number of recently used icons

/**
 * Check if an icon is from a bundled icon set
 */
export function isBundledIcon(iconName: string): boolean {
  if (!iconName || typeof iconName !== 'string') return false;
  
  const iconSet = getIconSet(iconName);
  return BUNDLED_ICON_SETS.includes(iconSet as typeof BUNDLED_ICON_SETS[number]);
}

/**
 * Extract icon set prefix from icon name
 * Examples: "ph:heart-fill" -> "ph", "mdi:home" -> "mdi"
 */
export function getIconSet(iconName: string): string {
  if (!iconName || typeof iconName !== 'string') return '';
  
  const colonIndex = iconName.indexOf(':');
  if (colonIndex === -1) return '';
  
  return iconName.substring(0, colonIndex);
}

/**
 * Get icon name without the set prefix
 * Examples: "ph:heart-fill" -> "heart-fill", "mdi:home" -> "home"
 */
export function getIconName(iconName: string): string {
  if (!iconName || typeof iconName !== 'string') return iconName;
  
  const colonIndex = iconName.indexOf(':');
  if (colonIndex === -1) return iconName;
  
  return iconName.substring(colonIndex + 1);
}

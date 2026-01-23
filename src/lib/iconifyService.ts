/**
 * Iconify API service
 * Handles searching the Iconify API and managing recently used icons
 */

import { ICONIFY_API_BASE, CUSTOM_ICONS_KEY, SEARCH_CACHE_KEY, CACHE_TTL, MAX_RECENT_ICONS } from './iconConfig';
import type { IconSearchResult } from './types';

interface SearchCacheEntry {
  query: string;
  results: IconSearchResult[];
  cachedAt: number;
}

interface RecentIcon {
  name: string;
  usedAt: number;
}

/**
 * Search Iconify API for icons
 * Results are cached for 24 hours
 */
export async function searchIconifyAPI(query: string, limit: number = 50): Promise<IconSearchResult[]> {
  if (!query || query.trim().length < 2) {
    return [];
  }

  const normalizedQuery = query.trim().toLowerCase();

  // Check cache first
  const cached = getCachedSearch(normalizedQuery);
  if (cached) {
    return cached;
  }

  try {
    const url = `${ICONIFY_API_BASE}/search?query=${encodeURIComponent(normalizedQuery)}&limit=${limit}`;
    const response = await fetch(url);

    if (!response.ok) {
      // Handle rate limiting
      if (response.status === 429) {
        console.warn('Iconify API rate limit reached');
        return [];
      }
      throw new Error(`Iconify API error: ${response.status}`);
    }

    const data = await response.json();

    // Transform API response to IconSearchResult[]
    // Iconify API returns: { icons: string[], total: number, limit: number, start: number, collections: object }
    const results: IconSearchResult[] = [];
    
    if (data.icons && Array.isArray(data.icons)) {
      for (const iconName of data.icons) {
        if (typeof iconName === 'string' && iconName.includes(':')) {
          const iconSet = iconName.split(':')[0];
          results.push({
            name: iconName,
            iconSet: iconSet,
            tags: data.tags?.[iconName] || [],
          });
        }
      }
    }

    // Cache the results
    setCachedSearch(normalizedQuery, results);

    return results;
  } catch (error) {
    console.error('Error searching Iconify API:', error);
    
    // Check if offline
    if (error instanceof TypeError && error.message.includes('fetch')) {
      console.warn('Network error - may be offline');
    }
    
    return [];
  }
}

/**
 * Get cached search results
 */
function getCachedSearch(query: string): IconSearchResult[] | null {
  if (typeof window === 'undefined') return null;

  try {
    const cached = localStorage.getItem(SEARCH_CACHE_KEY);
    if (!cached) return null;

    const cache: Record<string, SearchCacheEntry> = JSON.parse(cached);
    const entry = cache[query];

    if (!entry) return null;

    const now = Date.now();
    if (now - entry.cachedAt > CACHE_TTL) {
      // Expired, remove it
      delete cache[query];
      localStorage.setItem(SEARCH_CACHE_KEY, JSON.stringify(cache));
      return null;
    }

    return entry.results;
  } catch (error) {
    console.error('Error reading search cache:', error);
    return null;
  }
}

/**
 * Cache search results
 */
function setCachedSearch(query: string, results: IconSearchResult[]): void {
  if (typeof window === 'undefined') return;

  try {
    const cached = localStorage.getItem(SEARCH_CACHE_KEY);
    const cache: Record<string, SearchCacheEntry> = cached ? JSON.parse(cached) : {};

    cache[query] = {
      query,
      results,
      cachedAt: Date.now(),
    };

    // Clean up expired entries
    const now = Date.now();
    Object.keys(cache).forEach(key => {
      if (now - cache[key].cachedAt > CACHE_TTL) {
        delete cache[key];
      }
    });

    localStorage.setItem(SEARCH_CACHE_KEY, JSON.stringify(cache));
  } catch (error) {
    console.error('Error writing search cache:', error);
  }
}

/**
 * Get recently used custom icons
 */
export function getRecentlyUsedIcons(): string[] {
  if (typeof window === 'undefined') return [];

  try {
    const cached = localStorage.getItem(CUSTOM_ICONS_KEY);
    if (!cached) return [];

    const recent: RecentIcon[] = JSON.parse(cached);
    
    // Sort by most recently used
    recent.sort((a, b) => b.usedAt - a.usedAt);
    
    // Return just the icon names, limited to MAX_RECENT_ICONS
    return recent.slice(0, MAX_RECENT_ICONS).map(icon => icon.name);
  } catch (error) {
    console.error('Error reading recently used icons:', error);
    return [];
  }
}

/**
 * Save a custom icon to recently used list
 */
export function saveCustomIcon(iconName: string): void {
  if (typeof window === 'undefined') return;
  if (!iconName || typeof iconName !== 'string') return;

  try {
    const cached = localStorage.getItem(CUSTOM_ICONS_KEY);
    const recent: RecentIcon[] = cached ? JSON.parse(cached) : [];

    // Remove if already exists
    const existingIndex = recent.findIndex(icon => icon.name === iconName);
    if (existingIndex !== -1) {
      recent.splice(existingIndex, 1);
    }

    // Add to beginning
    recent.unshift({
      name: iconName,
      usedAt: Date.now(),
    });

    // Limit to MAX_RECENT_ICONS
    if (recent.length > MAX_RECENT_ICONS) {
      recent.splice(MAX_RECENT_ICONS);
    }

    localStorage.setItem(CUSTOM_ICONS_KEY, JSON.stringify(recent));
  } catch (error) {
    console.error('Error saving custom icon:', error);
  }
}

/**
 * Clear all search cache
 */
export function clearSearchCache(): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(SEARCH_CACHE_KEY);
  } catch (error) {
    console.error('Error clearing search cache:', error);
  }
}

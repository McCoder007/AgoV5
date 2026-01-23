/**
 * Icon caching system using localStorage
 * Implements TTL-based expiration and LRU eviction
 */

import { CACHE_KEY_PREFIX, CACHE_TTL, MAX_CACHE_SIZE } from './iconConfig';
import type { CachedIcon } from './types';

interface CacheEntry {
  data: string;
  cachedAt: number;
}

/**
 * Get cached icon data if it exists and hasn't expired
 */
export function getCachedIcon(name: string): CachedIcon | null {
  if (typeof window === 'undefined') return null;

  try {
    const key = `${CACHE_KEY_PREFIX}${name}`;
    const cached = localStorage.getItem(key);
    
    if (!cached) return null;

    const entry: CacheEntry = JSON.parse(cached);
    const now = Date.now();
    
    // Check if expired
    if (now - entry.cachedAt > CACHE_TTL) {
      localStorage.removeItem(key);
      return null;
    }

    return {
      name,
      data: entry.data,
      cachedAt: entry.cachedAt,
    };
  } catch (error) {
    console.error('Error reading icon cache:', error);
    return null;
  }
}

/**
 * Store icon data in cache
 * Enforces max cache size using LRU eviction
 */
export function setCachedIcon(name: string, data: string): void {
  if (typeof window === 'undefined') return;

  try {
    const key = `${CACHE_KEY_PREFIX}${name}`;
    const entry: CacheEntry = {
      data,
      cachedAt: Date.now(),
    };

    // Check cache size and evict if needed
    const currentSize = getCacheSize();
    if (currentSize >= MAX_CACHE_SIZE) {
      evictOldestIcon();
    }

    localStorage.setItem(key, JSON.stringify(entry));
  } catch (error) {
    console.error('Error writing icon cache:', error);
    // If storage is full, try to clear expired entries and retry
    if (error instanceof DOMException && error.code === 22) {
      clearExpiredCache();
      try {
        const key = `${CACHE_KEY_PREFIX}${name}`;
        const entry: CacheEntry = {
          data,
          cachedAt: Date.now(),
        };
        localStorage.setItem(key, JSON.stringify(entry));
      } catch (retryError) {
        console.error('Error writing icon cache after cleanup:', retryError);
      }
    }
  }
}

/**
 * Get current cache size
 */
export function getCacheSize(): number {
  if (typeof window === 'undefined') return 0;

  try {
    let count = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(CACHE_KEY_PREFIX)) {
        count++;
      }
    }
    return count;
  } catch (error) {
    console.error('Error getting cache size:', error);
    return 0;
  }
}

/**
 * Remove expired cache entries
 */
export function clearExpiredCache(): void {
  if (typeof window === 'undefined') return;

  try {
    const now = Date.now();
    const keysToRemove: string[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(CACHE_KEY_PREFIX)) {
        try {
          const cached = localStorage.getItem(key);
          if (cached) {
            const entry: CacheEntry = JSON.parse(cached);
            if (now - entry.cachedAt > CACHE_TTL) {
              keysToRemove.push(key);
            }
          }
        } catch (error) {
          // Invalid entry, remove it
          keysToRemove.push(key);
        }
      }
    }

    keysToRemove.forEach(key => localStorage.removeItem(key));
  } catch (error) {
    console.error('Error clearing expired cache:', error);
  }
}

/**
 * Evict the oldest icon from cache (LRU)
 */
function evictOldestIcon(): void {
  if (typeof window === 'undefined') return;

  try {
    let oldestKey: string | null = null;
    let oldestTime = Infinity;

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(CACHE_KEY_PREFIX)) {
        try {
          const cached = localStorage.getItem(key);
          if (cached) {
            const entry: CacheEntry = JSON.parse(cached);
            if (entry.cachedAt < oldestTime) {
              oldestTime = entry.cachedAt;
              oldestKey = key;
            }
          }
        } catch (error) {
          // Invalid entry, remove it
          if (key) {
            localStorage.removeItem(key);
            return; // Removed one, done
          }
        }
      }
    }

    if (oldestKey) {
      localStorage.removeItem(oldestKey);
    }
  } catch (error) {
    console.error('Error evicting oldest icon:', error);
  }
}

/**
 * Clear all icon cache entries
 */
export function clearAllCache(): void {
  if (typeof window === 'undefined') return;

  try {
    const keysToRemove: string[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(CACHE_KEY_PREFIX)) {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach(key => localStorage.removeItem(key));
  } catch (error) {
    console.error('Error clearing all cache:', error);
  }
}

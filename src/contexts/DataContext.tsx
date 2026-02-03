'use client';

import { createContext, useContext, ReactNode, useState, useEffect, useCallback, useRef } from 'react';
import { useItems, useCategories } from '@/hooks/useData';
import { Item, Category, LogEntry, UserPreferences, DEFAULT_PREFERENCES, ThemePreference } from '@/lib/types';
import { logsRepo } from '@/lib/storage/logsRepo';
import { prefsRepo } from '@/lib/storage/prefsRepo';

interface DataContextValue {
    items: Item[];
    categories: Category[];
    itemsLoading: boolean;
    categoriesLoading: boolean;
    logsLoading: boolean;
    allLogs: Record<string, LogEntry[]>;
    getLogsForItem: (itemId: string) => LogEntry[];
    reloadItems: () => void;
    reloadCategories: () => void;
    reloadLogs: () => void;
    reloadLogsForItem: (itemId: string) => Promise<void>;
    // Preferences
    prefs: UserPreferences;
    prefsLoading: boolean;
    updatePrefs: (updates: Partial<UserPreferences>) => Promise<void>;
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
    const { items, loading: itemsLoading, reload: reloadItems } = useItems();
    const { categories, loading: categoriesLoading, reload: reloadCategories } = useCategories();

    // Shared preferences state
    const [prefs, setPrefs] = useState<UserPreferences>(() => {
        // Try to get initial theme from localStorage to prevent flash
        if (typeof window !== 'undefined') {
            try {
                const themeHint = localStorage.getItem('ago-theme') as ThemePreference | null;
                if (themeHint) {
                    return {
                        ...DEFAULT_PREFERENCES,
                        theme: themeHint,
                    };
                }
            } catch (e) { }
        }
        return DEFAULT_PREFERENCES;
    });
    const [prefsLoading, setPrefsLoading] = useState(true);

    // Load preferences on mount
    useEffect(() => {
        async function loadPrefs() {
            setPrefsLoading(true);
            try {
                const data = await prefsRepo.get();
                setPrefs(data);
            } finally {
                setPrefsLoading(false);
            }
        }
        loadPrefs();
    }, []);

    // Update preferences (shared across all components)
    const updatePrefs = useCallback(async (updates: Partial<UserPreferences>) => {
        await prefsRepo.set(updates);
        setPrefs(prev => {
            const next = { ...prev, ...updates };
            return next;
        });
    }, []);

    // Global logs cache - keyed by itemId
    const [allLogs, setAllLogs] = useState<Record<string, LogEntry[]>>({});
    const [logsLoading, setLogsLoading] = useState(true);
    const initialLogsLoaded = useRef(false);

    // Fetch all logs when items change - using bulk query instead of N individual queries
    useEffect(() => {
        async function fetchAllLogs() {
            if (items.length === 0) {
                setAllLogs({});
                setLogsLoading(false);
                return;
            }

            // Only show loading on initial fetch, not refreshes (avoids unmounting the list)
            if (!initialLogsLoaded.current) {
                setLogsLoading(true);
            }
            // Single bulk query instead of N individual queries
            const logsMap = await logsRepo.getAllGroupedByItem();
            setAllLogs(logsMap);
            setLogsLoading(false);
            initialLogsLoaded.current = true;
        }

        fetchAllLogs();
    }, [items]);

    // Helper to get logs for a specific item (instant lookup)
    const getLogsForItem = useCallback((itemId: string): LogEntry[] => {
        return allLogs[itemId] || [];
    }, [allLogs]);

    // Reload all logs
    const reloadLogs = useCallback(async () => {
        if (items.length === 0) return;

        // Single bulk query instead of N individual queries
        const logsMap = await logsRepo.getAllGroupedByItem();
        setAllLogs(logsMap);
    }, [items]);

    // Reload logs for a specific item (more efficient than reloading all)
    const reloadLogsForItem = useCallback(async (itemId: string) => {
        const logs = await logsRepo.listByItem(itemId);
        setAllLogs(prev => ({ ...prev, [itemId]: logs }));
    }, []);

    return (
        <DataContext.Provider
            value={{
                items,
                categories,
                itemsLoading,
                categoriesLoading,
                logsLoading,
                allLogs,
                getLogsForItem,
                reloadItems,
                reloadCategories,
                reloadLogs,
                reloadLogsForItem,
                prefs,
                prefsLoading,
                updatePrefs,
            }}
        >
            {children}
        </DataContext.Provider>
    );
}

export function useDataContext() {
    const context = useContext(DataContext);
    if (context === undefined) {
        throw new Error('useDataContext must be used within a DataProvider');
    }
    return context;
}



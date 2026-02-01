'use client';

import { createContext, useContext, useCallback, type ReactNode } from 'react';

export interface ItemTransitionContextValue {
    startExitTransition: () => void;
}

const ItemTransitionContext = createContext<ItemTransitionContextValue | null>(null);

export function ItemTransitionProvider({
    children,
    startExitTransition,
}: {
    children: ReactNode;
    startExitTransition: () => void;
}) {
    const value: ItemTransitionContextValue = {
        startExitTransition: useCallback(startExitTransition, [startExitTransition]),
    };
    return (
        <ItemTransitionContext.Provider value={value}>
            {children}
        </ItemTransitionContext.Provider>
    );
}

export function useItemTransition(): ItemTransitionContextValue | null {
    return useContext(ItemTransitionContext);
}

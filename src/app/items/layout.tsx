'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { ItemTransitionProvider } from './ItemTransitionContext';

const SLIDE_TRANSITION = {
    type: 'tween' as const,
    duration: 0.3,
    ease: [0.32, 0.72, 0, 1] as [number, number, number, number],
};

export default function ItemsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const [exiting, setExiting] = useState(false);

    useEffect(() => {
        setExiting(false);
    }, [pathname]);

    const startExitTransition = useCallback(() => {
        setExiting(true);
    }, []);

    const handleAnimationComplete = useCallback(() => {
        if (exiting) {
            router.back();
        }
    }, [exiting, router]);

    return (
        <ItemTransitionProvider startExitTransition={startExitTransition}>
            <motion.div
                className="fixed inset-0 z-10 flex flex-col min-h-[100dvh] w-full overflow-hidden bg-white dark:bg-black"
                initial={{ x: '100%' }}
                animate={{ x: exiting ? '100%' : 0 }}
                transition={SLIDE_TRANSITION}
                onAnimationComplete={handleAnimationComplete}
            >
                {children}
            </motion.div>
        </ItemTransitionProvider>
    );
}

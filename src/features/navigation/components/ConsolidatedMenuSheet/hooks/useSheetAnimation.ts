import { useEffect, useState } from 'react';

/**
 * Hook to manage sheet enter/exit animations
 * Handles mounting/unmounting with CSS transitions
 */
export function useSheetAnimation(isOpen: boolean) {
    const [isEntering, setIsEntering] = useState(false);
    const [shouldRender, setShouldRender] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setShouldRender(true);
            // Double RAF ensures DOM is ready for transition
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    setIsEntering(true);
                });
            });
        } else if (shouldRender) {
            setIsEntering(false);
            // Wait for exit animation to complete
            setTimeout(() => {
                setShouldRender(false);
            }, 400);
        }
    }, [isOpen, shouldRender]);

    return { isEntering, shouldRender };
}

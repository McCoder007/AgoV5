import { Category } from '@/lib/types';

/**
 * Get the color for a category
 */
export function getCategoryColor(categoryId: string, categories: Category[]): string {
    const category = categories.find(c => c.id === categoryId);
    if (category?.color) return category.color;
    return '#6B7280'; // Default gray
}

/**
 * Get the slide animation class based on direction
 */
export function getSlideClass(slideDirection: 'left' | 'right' | null): string {
    if (slideDirection === 'left') return 'animate-slide-in-left';
    if (slideDirection === 'right') return 'animate-slide-in-right';
    return '';
}

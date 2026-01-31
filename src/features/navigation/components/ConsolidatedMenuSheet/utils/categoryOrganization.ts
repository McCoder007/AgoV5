import { Category } from '@/lib/types';

// Standard category order per spec
const STANDARD_CATEGORY_ORDER = [
    'Personal',
    'Home',
    'Health',
    'Car',
    'Finance',
    'Fitness',
    'People',
    'Pets'
];

/**
 * Organizes categories with standard ones first (in defined order),
 * followed by user-created categories (alphabetically)
 */
export function organizeCategories(categories: Category[]): Category[] {
    const standard: (Category | undefined)[] = new Array(STANDARD_CATEGORY_ORDER.length);
    const userCreated: Category[] = [];

    categories.forEach(cat => {
        const index = STANDARD_CATEGORY_ORDER.indexOf(cat.name);
        if (index >= 0) {
            standard[index] = cat;
        } else {
            userCreated.push(cat);
        }
    });

    return [
        ...standard.filter((cat): cat is Category => cat !== undefined),
        ...userCreated.sort((a, b) => a.name.localeCompare(b.name))
    ];
}

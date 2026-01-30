/**
 * Date parsing utilities
 * Handles conversion between Date objects and YYYY-MM-DD strings
 */

/**
 * Parses a YYYY-MM-DD string into a Date object treated as local midnight.
 * Crucially, prevents timezone shifts by handling the string manually.
 */
export function parseDateOnly(dateStr: string): Date {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        throw new Error(`Invalid date format: ${dateStr}`);
    }
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d);
}

/**
 * Get today's date string YYYY-MM-DD
 */
export function getTodayDateString(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * Convert a Date object to YYYY-MM-DD string
 */
export function dateToString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

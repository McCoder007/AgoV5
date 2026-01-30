import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
    diffDaysDateOnly,
    formatAgo,
    parseDateOnly,
    calculateNextDue,
    intervalToDays,
    daysUntilDue,
    formatNextDue,
    calculateIntervalProgress,
    getTodayDateString,
    groupTasksForWeekViewSmart,
    groupTasksForMonthViewSmart,
    TaskWithDue
} from './index';

describe('Date Helpers', () => {
    describe('parseDateOnly', () => {
        it('parses YYYY-MM-DD correctly', () => {
            const date = parseDateOnly('2023-01-01');
            expect(date.getFullYear()).toBe(2023);
            expect(date.getMonth()).toBe(0); // Jan is 0
            expect(date.getDate()).toBe(1);
        });

        it('throws on invalid format', () => {
            expect(() => parseDateOnly('2023/01/01')).toThrow();
        });
    });

    describe('diffDaysDateOnly', () => {
        it('calculates same day as 0', () => {
            expect(diffDaysDateOnly('2023-01-01', '2023-01-01')).toBe(0);
        });

        it('calculates yesterday as 1', () => {
            expect(diffDaysDateOnly('2023-01-02', '2023-01-01')).toBe(1);
        });

        it('calculates future correctly', () => {
            expect(diffDaysDateOnly('2023-01-01', '2023-01-02')).toBe(-1);
        });

        it('handles month boundaries', () => {
            expect(diffDaysDateOnly('2023-02-01', '2023-01-31')).toBe(1);
        });

        it('handles year boundaries', () => {
            expect(diffDaysDateOnly('2024-01-01', '2023-12-31')).toBe(1);
        });
    });

    describe('formatAgo', () => {
        it('formats 0 days as Today', () => {
            expect(formatAgo(0)).toBe('Today');
        });

        it('formats 1 day as Yesterday', () => {
            expect(formatAgo(1)).toBe('Yesterday');
        });

        it('formats X days ago', () => {
            expect(formatAgo(5)).toBe('5 days ago');
            expect(formatAgo(364)).toBe('364 days ago');
        });

        it('formats years and days', () => {
            expect(formatAgo(365)).toBe('1 year 0 days ago');
            expect(formatAgo(366)).toBe('1 year 1 day ago');
            expect(formatAgo(730)).toBe('2 years 0 days ago');
            expect(formatAgo(731)).toBe('2 years 1 day ago');
        });
    });

    describe('calculateNextDue', () => {
        it('calculates days correctly', () => {
            expect(calculateNextDue('2023-01-01', 7, 'days')).toBe('2023-01-08');
            expect(calculateNextDue('2023-01-01', 30, 'days')).toBe('2023-01-31');
        });

        it('calculates weeks correctly', () => {
            expect(calculateNextDue('2023-01-01', 1, 'weeks')).toBe('2023-01-08');
            expect(calculateNextDue('2023-01-01', 2, 'weeks')).toBe('2023-01-15');
        });

        it('calculates months correctly', () => {
            expect(calculateNextDue('2023-01-15', 1, 'months')).toBe('2023-02-15');
            expect(calculateNextDue('2023-01-31', 1, 'months')).toBe('2023-03-03'); // Feb overflow
        });

        it('calculates years correctly', () => {
            expect(calculateNextDue('2023-01-01', 1, 'years')).toBe('2024-01-01');
            expect(calculateNextDue('2024-02-29', 1, 'years')).toBe('2025-03-01'); // Leap year
        });

        it('handles year boundaries', () => {
            expect(calculateNextDue('2023-12-25', 14, 'days')).toBe('2024-01-08');
        });
    });

    describe('intervalToDays', () => {
        it('converts days correctly', () => {
            expect(intervalToDays(30, 'days')).toBe(30);
        });

        it('converts weeks correctly', () => {
            expect(intervalToDays(2, 'weeks')).toBe(14);
        });

        it('converts months correctly', () => {
            expect(intervalToDays(1, 'months')).toBe(30);
            expect(intervalToDays(3, 'months')).toBe(90);
        });

        it('converts years correctly', () => {
            expect(intervalToDays(1, 'years')).toBe(365);
            expect(intervalToDays(2, 'years')).toBe(730);
        });
    });

    describe('daysUntilDue', () => {
        beforeEach(() => {
            vi.useFakeTimers();
            vi.setSystemTime(new Date(2023, 5, 15)); // June 15, 2023 in local time
        });

        afterEach(() => {
            vi.useRealTimers();
        });

        it('returns positive for future dates', () => {
            expect(daysUntilDue('2023-06-20')).toBe(5);
        });

        it('returns 0 for today', () => {
            const result = daysUntilDue('2023-06-15');
            expect(Math.abs(result)).toBe(0); // Handle -0 vs +0 edge case
        });

        it('returns negative for past dates', () => {
            expect(daysUntilDue('2023-06-10')).toBe(-5);
        });
    });

    describe('formatNextDue', () => {
        beforeEach(() => {
            vi.useFakeTimers();
            vi.setSystemTime(new Date(2023, 5, 15)); // June 15, 2023 in local time
        });

        afterEach(() => {
            vi.useRealTimers();
        });

        it('formats overdue dates', () => {
            const result = formatNextDue('2023-06-10');
            expect(result.style).toBe('overdue');
            expect(result.text).toBe('Overdue by 5 days');
            expect(result.daysRemaining).toBe(-5);
        });

        it('formats today as urgent', () => {
            const result = formatNextDue('2023-06-15');
            expect(result.style).toBe('urgent');
            expect(result.text).toBe('Due today');
            expect(result.daysRemaining).toBe(0);
        });

        it('formats soon (within 7 days)', () => {
            const result = formatNextDue('2023-06-18');
            expect(result.style).toBe('urgent'); // 3 days is urgent
            expect(result.text).toBe('in 3 days');
        });

        it('formats normal dates (more than 7 days)', () => {
            const result = formatNextDue('2023-06-30');
            expect(result.style).toBe('normal');
            expect(result.text).toContain('June 30');
        });
    });

    describe('calculateIntervalProgress', () => {
        beforeEach(() => {
            vi.useFakeTimers();
            vi.setSystemTime(new Date(2023, 5, 15)); // June 15, 2023 in local time
        });

        afterEach(() => {
            vi.useRealTimers();
        });

        it('returns 0 for null lastDone', () => {
            expect(calculateIntervalProgress(null, 30)).toBe(0);
        });

        it('returns 0 for zero interval', () => {
            expect(calculateIntervalProgress('2023-06-01', 0)).toBe(0);
        });

        it('calculates correct progress', () => {
            // 15 days since, 30 day interval = 50%
            expect(calculateIntervalProgress('2023-06-01', 30)).toBeCloseTo(46.67, 1); // 14 days / 30
        });

        it('caps at 100% for overdue', () => {
            // 45 days since, 30 day interval = should be 100%, not 150%
            expect(calculateIntervalProgress('2023-05-01', 30)).toBe(100);
        });

        it('returns 0 for today', () => {
            expect(calculateIntervalProgress('2023-06-15', 30)).toBe(0);
        });
    });

    describe('Calendar Anchoring', () => {
        const today = parseDateOnly('2026-01-12'); // Monday

        const tasks: TaskWithDue[] = [
            {
                id: '1',
                title: 'Task Today',
                categoryId: 'cat1',
                dueDate: parseDateOnly('2026-01-12'),
                dueDateStr: '2026-01-12',
                lastDone: null,
                interval: 7,
                intervalUnit: 'days'
            },
            {
                id: '2',
                title: 'Task This Week (Thursday)',
                categoryId: 'cat1',
                dueDate: parseDateOnly('2026-01-15'),
                dueDateStr: '2026-01-15',
                lastDone: null,
                interval: 7,
                intervalUnit: 'days'
            },
            {
                id: '3',
                title: 'Task Next Week',
                categoryId: 'cat1',
                dueDate: parseDateOnly('2026-01-20'),
                dueDateStr: '2026-01-20',
                lastDone: null,
                interval: 7,
                intervalUnit: 'days'
            },
            {
                id: '4',
                title: 'Task In a Couple Weeks',
                categoryId: 'cat1',
                dueDate: parseDateOnly('2026-01-29'),
                dueDateStr: '2026-01-29',
                lastDone: null,
                interval: 7,
                intervalUnit: 'days'
            }
        ];

        describe('groupTasksForWeekViewSmart anchoring', () => {
            it('anchors to today when viewing current week', () => {
                const currentWeekStart = parseDateOnly('2026-01-11'); // Sunday
                const groups = groupTasksForWeekViewSmart(tasks, currentWeekStart, today);

                expect(groups.thisWeek.map(t => t.id)).toContain('1');
                expect(groups.thisWeek.map(t => t.id)).toContain('2');
                expect(groups.nextWeek.map(t => t.id)).toContain('3');
                expect(groups.inACoupleWeeks.map(t => t.id)).toContain('4');
            });

            it('remains anchored to today when viewing next week', () => {
                const currentWeekStart = parseDateOnly('2026-01-18'); // Next Sunday
                const groups = groupTasksForWeekViewSmart(tasks, currentWeekStart, today);

                expect(groups.thisWeek.map(t => t.id)).toContain('1');
                expect(groups.thisWeek.map(t => t.id)).toContain('2');
                expect(groups.nextWeek.map(t => t.id)).toContain('3');
                expect(groups.inACoupleWeeks.map(t => t.id)).toContain('4');
            });
        });

        describe('groupTasksForMonthViewSmart anchoring', () => {
            it('anchors to today when viewing current month', () => {
                const groups = groupTasksForMonthViewSmart(tasks, 0, 2026, today); // January
                expect(groups.thisMonth.map(t => t.id)).toContain('1');
                expect(groups.thisMonth.map(t => t.id)).toContain('2');
                expect(groups.thisMonth.map(t => t.id)).toContain('3');
                expect(groups.thisMonth.map(t => t.id)).toContain('4');
            });

            it('remains anchored to today when viewing next month', () => {
                const groups = groupTasksForMonthViewSmart(tasks, 1, 2026, today); // February
                expect(groups.thisMonth.map(t => t.id)).toContain('1');
                expect(groups.thisMonth.map(t => t.id)).toContain('2');
                expect(groups.thisMonth.map(t => t.id)).toContain('3');
                expect(groups.thisMonth.map(t => t.id)).toContain('4');
            });
        });
    });
});


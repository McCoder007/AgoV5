import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { itemService } from './itemService';
import { itemsRepo } from './itemsRepo';
import { logsRepo } from './logsRepo';
import { getTodayDateString, calculateNextDue } from '@/shared/utils/dateUtils';

vi.mock('./itemsRepo');
vi.mock('./logsRepo');
vi.mock('@/shared/utils/dateUtils', () => ({
    getTodayDateString: vi.fn(),
    calculateNextDue: vi.fn(),
    diffDaysDateOnly: vi.fn(),
    parseDateOnly: vi.fn(),
}));

describe('itemService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('completeItem', () => {
        it('should add a log and sync due date', async () => {
            const itemId = 'item-1';
            const today = '2026-01-07';
            (getTodayDateString as any).mockReturnValue(today);

            const syncSpy = vi.spyOn(itemService, 'syncItemNextDue').mockResolvedValue(undefined);

            await itemService.completeItem(itemId);

            expect(logsRepo.add).toHaveBeenCalledWith(itemId, today);
            expect(syncSpy).toHaveBeenCalledWith(itemId);
        });
    });

    describe('syncItemNextDue', () => {
        it('should update item nextDue based on last log', async () => {
            const itemId = 'item-1';
            const item = {
                id: itemId,
                reminder: {
                    enabled: true,
                    interval: 30,
                    intervalUnit: 'days',
                    nextDue: '2026-02-01'
                }
            };
            const lastLog = { date: '2026-01-01' };
            const newNextDue = '2026-01-31';

            (itemsRepo.get as any).mockResolvedValue(item);
            (logsRepo.getLastLog as any).mockResolvedValue(lastLog);
            (calculateNextDue as any).mockReturnValue(newNextDue);

            await itemService.syncItemNextDue(itemId);

            expect(calculateNextDue).toHaveBeenCalledWith('2026-01-01', 30, 'days');
            expect(itemsRepo.update).toHaveBeenCalledWith(itemId, {
                reminder: {
                    ...item.reminder,
                    nextDue: newNextDue
                }
            });
        });

        it('should do nothing if item has no reminder', async () => {
            (itemsRepo.get as any).mockResolvedValue({ id: '1' });
            await itemService.syncItemNextDue('1');
            expect(itemsRepo.update).not.toHaveBeenCalled();
        });

        it('should do nothing if no logs exist', async () => {
            const item = { id: '1', reminder: { enabled: true } };
            (itemsRepo.get as any).mockResolvedValue(item);
            (logsRepo.getLastLog as any).mockResolvedValue(null);

            await itemService.syncItemNextDue('1');
            expect(itemsRepo.update).not.toHaveBeenCalled();
        });
    });
});

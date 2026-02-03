import { itemsRepo } from './itemsRepo';
import { logsRepo } from './logsRepo';
import { getTodayDateString, calculateNextDue } from '@/shared/utils/dateUtils';

export const itemService = {
    /**
     * Mark an item as done today and update its next due date
     */
    async completeItem(itemId: string, note?: string): Promise<void> {
        const today = getTodayDateString();
        await logsRepo.add(itemId, today, note);
        await this.syncItemNextDue(itemId);
    },

    /**
     * Recalculate and update the next due date for an item based on its latest log
     */
    async syncItemNextDue(itemId: string): Promise<void> {
        const item = await itemsRepo.get(itemId);
        if (!item || !item.reminder || !item.reminder.enabled) {
            return;
        }

        const lastLog = await logsRepo.getLastLog(itemId);
        if (!lastLog) {
            // If no logs, nextDue should probably be null or handled by creation logic
            // For now, we'll keep it as is if no logs exist
            return;
        }

        const nextDue = calculateNextDue(
            lastLog.date,
            item.reminder.interval,
            item.reminder.intervalUnit
        );

        await itemsRepo.update(itemId, {
            reminder: {
                ...item.reminder,
                nextDue
            }
        });
    },

    /**
     * Delete a log entry and update the item's next due date
     */
    async deleteLog(itemId: string, logId: string): Promise<void> {
        await logsRepo.delete(logId);
        await this.syncItemNextDue(itemId);
    }
};

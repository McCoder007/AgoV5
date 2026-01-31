import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { IntervalUnit, NotifyTiming, Reminder } from '@/lib/types';
import { itemsRepo } from '@/lib/storage/itemsRepo';
import { recentCategoriesRepo } from '@/lib/storage/recentCategories';
import { calculateNextDue, formatNextDue } from '@/shared/utils/dateUtils';

interface UseEditItemFormOptions {
    itemId: string;
    title: string;
    categoryId: string;
    selectedIcon: string;
    hasCustomIcon: boolean;
    reminderEnabled: boolean;
    reminderInterval: number;
    reminderUnit: IntervalUnit;
    notifyTiming: NotifyTiming;
    initialTitle: string;
    initialCategoryId: string;
    initialIcon: string;
    initialHasCustomIcon: boolean;
    initialReminder?: Reminder | null;
    lastDoneDate?: string | null;
    onSave: () => void;
    onClose: () => void;
    reloadItems: () => void;
}

export function useEditItemForm({
    itemId,
    title,
    categoryId,
    selectedIcon,
    hasCustomIcon,
    reminderEnabled,
    reminderInterval,
    reminderUnit,
    notifyTiming,
    initialTitle,
    initialCategoryId,
    initialIcon,
    initialHasCustomIcon,
    initialReminder,
    lastDoneDate,
    onSave,
    onClose,
    reloadItems
}: UseEditItemFormOptions) {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // Check if anything changed
    const isReminderChanged = useMemo(() => {
        const wasEnabled = initialReminder?.enabled ?? false;
        if (wasEnabled !== reminderEnabled) return true;
        if (!reminderEnabled) return false;
        return (
            reminderInterval !== initialReminder?.interval ||
            reminderUnit !== initialReminder?.intervalUnit ||
            notifyTiming !== initialReminder?.notifyTiming
        );
    }, [initialReminder, reminderEnabled, reminderInterval, reminderUnit, notifyTiming]);

    const isIconChanged = selectedIcon !== initialIcon || hasCustomIcon !== initialHasCustomIcon;
    const isChanged = title.trim() !== initialTitle || categoryId !== initialCategoryId || isReminderChanged || isIconChanged;

    // Calculate next due for display
    const nextDueInfo = useMemo(() => {
        if (!reminderEnabled || !lastDoneDate) return null;
        const nextDue = calculateNextDue(lastDoneDate, reminderInterval, reminderUnit);
        return formatNextDue(nextDue);
    }, [reminderEnabled, lastDoneDate, reminderInterval, reminderUnit]);

    // Reminder is disabled if item has never been completed
    const reminderDisabled = !lastDoneDate;
    const reminderDisabledReason = 'Complete this item first to enable reminders';

    const handleSubmit = async () => {
        if (!title.trim() || !categoryId) return;

        setIsSubmitting(true);
        try {
            // Build reminder data
            let reminderData: Reminder | null = null;
            if (reminderEnabled && lastDoneDate) {
                reminderData = {
                    enabled: true,
                    interval: reminderInterval,
                    intervalUnit: reminderUnit,
                    notifyTiming: notifyTiming,
                    nextDue: calculateNextDue(lastDoneDate, reminderInterval, reminderUnit),
                    lastNotified: initialReminder?.lastNotified || null,
                };
            }

            await itemsRepo.update(itemId, {
                title: title.trim(),
                categoryId,
                reminder: reminderData,
                icon: selectedIcon !== 'ph:list-bullets-fill' && hasCustomIcon ? selectedIcon : undefined,
            });
            if (categoryId) {
                recentCategoriesRepo.trackUsage(categoryId);
            }
            onSave();
            onClose();
        } catch (error) {
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async () => {
        setIsSubmitting(true);
        try {
            await itemsRepo.delete(itemId);
            router.replace('/');
            reloadItems();
        } catch (error) {
            console.error(error);
        }
    };

    const handleMenuDelete = () => {
        setIsMenuOpen(false);
        setShowDeleteConfirm(true);
    };

    return {
        isSubmitting,
        showDeleteConfirm,
        setShowDeleteConfirm,
        isMenuOpen,
        setIsMenuOpen,
        isChanged,
        nextDueInfo,
        reminderDisabled,
        reminderDisabledReason,
        handleSubmit,
        handleDelete,
        handleMenuDelete,
    };
}

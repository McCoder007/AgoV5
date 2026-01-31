import { useState, useEffect } from 'react';
import { Item, Category, IntervalUnit, NotifyTiming, Reminder } from '@/lib/types';
import { CATEGORY_DEFAULT_ICONS } from '@/lib/categoryConstants';

interface UseItemInitializationOptions {
    isOpen: boolean;
    itemId: string;
    initialTitle: string;
    initialCategoryId: string;
    initialReminder?: Reminder | null;
    items: Item[];
    categories: Category[];
}

export function useItemInitialization({
    isOpen,
    itemId,
    initialTitle,
    initialCategoryId,
    initialReminder,
    items,
    categories
}: UseItemInitializationOptions) {
    const [title, setTitle] = useState(initialTitle);
    const [categoryId, setCategoryId] = useState(initialCategoryId);
    const [selectedIcon, setSelectedIcon] = useState<string>('ph:list-bullets-fill');
    const [initialIcon, setInitialIcon] = useState<string>('ph:list-bullets-fill');
    const [hasCustomIcon, setHasCustomIcon] = useState(false);
    const [initialHasCustomIcon, setInitialHasCustomIcon] = useState(false);
    const [isInputFocused, setIsInputFocused] = useState(false);

    // Reminder state
    const [reminderEnabled, setReminderEnabled] = useState(false);
    const [reminderInterval, setReminderInterval] = useState(30);
    const [reminderUnit, setReminderUnit] = useState<IntervalUnit>('days');
    const [notifyTiming, setNotifyTiming] = useState<NotifyTiming>('1-week');

    // Initialize form when modal opens
    useEffect(() => {
        if (isOpen) {
            setTitle(initialTitle);
            setCategoryId(initialCategoryId);

            // Load item icon
            const item = items.find(i => i.id === itemId);
            if (item) {
                const category = categories.find(c => c.id === item.categoryId);
                const defaultIcon = category?.icon || (category ? (CATEGORY_DEFAULT_ICONS[category.id.toLowerCase()] || CATEGORY_DEFAULT_ICONS[category.name.toLowerCase()] || 'ph:list-bullets-fill') : 'ph:list-bullets-fill');
                const iconToUse = item.icon || defaultIcon;
                setSelectedIcon(iconToUse);
                setInitialIcon(iconToUse);
                setHasCustomIcon(!!item.icon);
                setInitialHasCustomIcon(!!item.icon);
            } else {
                const category = categories.find(c => c.id === initialCategoryId);
                const defaultIcon = category?.icon || (category ? (CATEGORY_DEFAULT_ICONS[category.id.toLowerCase()] || CATEGORY_DEFAULT_ICONS[category.name.toLowerCase()] || 'ph:list-bullets-fill') : 'ph:list-bullets-fill');
                setSelectedIcon(defaultIcon);
                setInitialIcon(defaultIcon);
                setHasCustomIcon(false);
                setInitialHasCustomIcon(false);
            }

            // Initialize reminder state from props
            if (initialReminder?.enabled) {
                setReminderEnabled(true);
                setReminderInterval(initialReminder.interval);
                setReminderUnit(initialReminder.intervalUnit);
                setNotifyTiming(initialReminder.notifyTiming);
            } else {
                setReminderEnabled(false);
                setReminderInterval(30);
                setReminderUnit('days');
                setNotifyTiming('1-week');
            }
        }
    }, [isOpen, initialTitle, initialCategoryId, initialReminder, items, categories, itemId]);

    // Auto-update icon when category changes (only if no custom icon)
    useEffect(() => {
        const selectedCategory = categories.find(c => c.id === categoryId);
        if (selectedCategory && !hasCustomIcon) {
            const defaultIcon = selectedCategory.icon || (CATEGORY_DEFAULT_ICONS[selectedCategory.id.toLowerCase()] || CATEGORY_DEFAULT_ICONS[selectedCategory.name.toLowerCase()] || 'ph:list-bullets-fill');
            setSelectedIcon(defaultIcon);
        }
    }, [categoryId, categories, hasCustomIcon]);

    return {
        title,
        setTitle,
        categoryId,
        setCategoryId,
        selectedIcon,
        setSelectedIcon,
        initialIcon,
        hasCustomIcon,
        setHasCustomIcon,
        initialHasCustomIcon,
        isInputFocused,
        setIsInputFocused,
        reminderEnabled,
        setReminderEnabled,
        reminderInterval,
        setReminderInterval,
        reminderUnit,
        setReminderUnit,
        notifyTiming,
        setNotifyTiming,
    };
}

import { Item, Category } from '@/lib/types';
import { ItemColor } from '@/shared/utils/dateUtils';

export interface ViewProps {
    item: Item;
    category: Category | undefined;
    displayIcon: string;
    categoryName: string;
    isDarkMode: boolean;
    daysSince: number | null;
    lastLogDate: string | undefined;
    hasReminder: boolean;
    nextDueStr: string | null;
    statusText: string;
    color: ItemColor;
}

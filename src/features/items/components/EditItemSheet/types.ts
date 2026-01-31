import { Reminder } from '@/lib/types';

export interface EditItemSheetProps {
    isOpen: boolean;
    onClose: () => void;
    itemId: string;
    initialTitle: string;
    initialCategoryId: string;
    initialReminder?: Reminder | null;
    lastDoneDate?: string | null; // YYYY-MM-DD format
    onSave: () => void;
    onCategoryCreated?: () => void;
}

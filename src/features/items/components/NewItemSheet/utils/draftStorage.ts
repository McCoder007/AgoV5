import { TaskFile } from '@/lib/types';

const DRAFT_STORAGE_KEY = 'ago-new-item-draft';
const MAX_DRAFT_BYTES = 2 * 1024 * 1024; // 2MB

export interface ItemDraft {
  title: string;
  categoryId: string;
  noteText?: string;
  pendingPhotos?: string[];
  pendingFiles?: TaskFile[];
}

function capDraftForStorage(draft: ItemDraft): ItemDraft {
  let current = { ...draft };
  let str = JSON.stringify(current);
  while (str.length > MAX_DRAFT_BYTES && (current.pendingPhotos?.length || current.pendingFiles?.length)) {
    if (current.pendingPhotos?.length) {
      current = { ...current, pendingPhotos: current.pendingPhotos.slice(0, -1) };
    } else if (current.pendingFiles?.length) {
      current = { ...current, pendingFiles: current.pendingFiles.slice(0, -1) };
    }
    str = JSON.stringify(current);
  }
  return current;
}

export const saveDraft = (draft: ItemDraft) => {
  try {
    const capped = capDraftForStorage(draft);
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(capped));
  } catch (e) {
    console.error('Failed to save draft:', e);
  }
};

export const getDraft = (): ItemDraft | null => {
  if (typeof window === 'undefined') return null;
  try {
    const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (e) {
    console.error('Failed to load draft:', e);
    return null;
  }
};

export const clearDraft = () => {
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear draft:', e);
  }
};

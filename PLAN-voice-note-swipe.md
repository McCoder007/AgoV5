# Plan: Swipe-to-Reveal Actions + Voice Note Modal

## Summary

Replace the current "swipe-to-complete" gesture with a "swipe-to-reveal buttons" pattern, and add a voice note modal that auto-records, transcribes via OpenAI, and saves a summary note when completing an item.

---

## Key Design Decisions

- **Swipe model**: Change from "fire action on threshold" to "snap to detent and reveal buttons". Right swipe reveals 160px (two 80px buttons). Left swipe reveals 80px (one Undo button).
- **Voice recording**: Reuse existing `useVoiceRecorder` hook and `/api/voice-note` route. No new API work needed.
- **Data storage**: Save voice note summary to `LogEntry.note` via existing `logsRepo.add(itemId, date, note)`. Just pass note through `itemService.completeItem()`.
- **Modal pattern**: Follow existing `NotesEntrySheet` pattern (fixed overlay, z-[110], slide-up, backdrop blur).

---

## Implementation Steps

### Step 1: Data layer — `itemService.completeItem()` accepts note

**File**: `src/lib/storage/itemService.ts`

Add optional `note` parameter to `completeItem`:
```typescript
async completeItem(itemId: string, note?: string): Promise<void> {
    const today = getTodayDateString();
    await logsRepo.add(itemId, today, note);  // logsRepo.add already accepts note
    await this.syncItemNextDue(itemId);
},
```

### Step 2: Completion hook — `triggerCompletion()` accepts note

**File**: `src/features/items/components/ItemCard/useTaskCompletion.ts`

Change `triggerCompletion` signature to `(note?: string) => Promise<void>` and pass `note` through to `itemService.completeItem(itemId, note)`.

### Step 3: Rewrite swipe gesture to snap-to-detent

**File**: `src/features/items/components/ItemCard/useSwipeGesture.ts`

Major changes:
- Remove `onSwipeRight`/`onSwipeLeft` callbacks from config
- Add `rightRevealWidth` (160) and `leftRevealWidth` (80) config
- Track `revealState: 'closed' | 'open-right' | 'open-left'`
- On drag end: snap `offsetX` to detent position based on distance/velocity instead of firing actions
- Expose `revealState` and `closeReveal()` function
- `handleLinkClick`: prevent navigation and close reveal when `revealState !== 'closed'`
- Clamp drag to ~1.2x reveal width for rubber-band feel

### Step 4: Replace SwipeBackground with SwipeActions

**File**: `src/features/items/components/ItemCard/components/SwipeBackground.tsx` → rename to SwipeActions

New layout:
- **Right reveal (offsetX > 0)**: Two buttons anchored left
  - "Complete" — green `#34c759`, Check icon, 80px wide
  - "Add Note" — blue `#007aff`, Mic icon, 80px wide
  - Each: flex column, centered icon (20px) + label (13px, font-weight 600)
- **Left reveal (offsetX < 0)**: One "Undo" button anchored right, red, 80px
- Keep stamp animation and particle burst on the Complete button area
- Buttons get `onClick` handlers: `onComplete`, `onAddNote`, `onUndo`

### Step 5: Build VoiceNoteModal

**New file**: `src/features/items/components/ItemCard/components/VoiceNoteModal.tsx`

Props: `{ isOpen, itemTitle, onClose, onSaveAndComplete: (noteText: string) => void }`

Three states managed internally:

**Recording** (auto-starts on open):
- Pulsing mic circle (120px, blue `#007aff`, keyframe pulse animation)
- Timer from `useVoiceRecorder` (M:SS format, 32px, blue, tabular-nums)
- "Recording Note" title + "for '{itemTitle}'" subtitle
- Cancel button (secondary) + Stop button (red `#ff3b30`)

**Processing** (after Stop):
- Spinner (Loader2 animate-spin)
- Cycling processing messages (every 2s)
- No user buttons

**Review** (after transcription):
- Editable textarea pre-filled with AI summary bullets
- "Discard" button (secondary, red text) + "Save & Complete" button (blue `#007aff`)

Error handling: If transcription fails, show error with "Try Again" and "Cancel" buttons.

Shell follows NotesEntrySheet pattern: fixed inset-0 z-[110], backdrop rgba(0,0,0,0.3) + blur(8px), bg-white dark:bg-[#2C2C2E], 24px top radius, 300ms slide-up.

### Step 6: Wire everything in ItemCard

**File**: `src/features/items/components/ItemCard/index.tsx`

- Add `isVoiceNoteOpen` state
- Update `useSwipeGesture` call (remove action callbacks, use new API)
- Define handlers: `handleCompleteFromButton`, `handleAddNote`, `handleUndoFromButton`, `handleSaveAndComplete`
- Replace `<SwipeBackground>` with `<SwipeActions>` passing new props
- Render `<VoiceNoteModal>` at component root
- When `revealState !== 'closed'`, disable Link navigation (close reveal on tap instead)

---

## Files Modified

| File | Change |
|------|--------|
| `src/lib/storage/itemService.ts` | Add `note?` param |
| `src/features/items/components/ItemCard/useTaskCompletion.ts` | Pass `note` through |
| `src/features/items/components/ItemCard/useSwipeGesture.ts` | Rewrite to snap-to-detent |
| `src/features/items/components/ItemCard/components/SwipeBackground.tsx` | Replace with SwipeActions |
| `src/features/items/components/ItemCard/index.tsx` | Integrate new swipe + modal |

## Files Created

| File | Purpose |
|------|---------|
| `src/features/items/components/ItemCard/components/VoiceNoteModal.tsx` | Three-state voice note bottom sheet |

---

## Potential Issues to Watch

1. **Button taps through translated card**: The card is a `<Link>` that translates away. Need to ensure `pointer-events: none` on the Link when buttons are revealed so taps reach the action buttons behind it.
2. **Multiple cards open**: When one card is swiped open, swiping another should close the first. May need a parent-level "active card" state or a close-all mechanism.
3. **iOS Safari**: Test that button taps register reliably on translated elements with `touchAction: pan-y`.

---

## Verification

1. Swipe right on a list item → two buttons revealed (Complete + Add Note)
2. Tap Complete → item completes with existing animation, no note on LogEntry
3. Tap Add Note → modal opens, recording starts automatically
4. Stop recording → processing spinner → review textarea with summary
5. Edit text, tap "Save & Complete" → modal closes, item completes, LogEntry has note
6. Swipe left → Undo button revealed, tap to undo
7. Check dark mode renders correctly
8. Run `npm run build` to verify no type errors

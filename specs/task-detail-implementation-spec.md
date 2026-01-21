# Task Detail Page Redesign - Implementation Spec

## Overview
Complete redesign of the task detail page to include a notes system with text, voice (AI-summarized), and photo capabilities. Implementation will be done in stages to ensure quality at each step.

---

## Stage 1: Update Task Detail Page UI (No Modals Yet)

### Objective
Update the visual layout and styling of the task detail page without implementing any modal functionality yet. This creates the foundation for all subsequent features.

### Changes Required

#### 1. Header Section
- Keep existing back button and edit icon
- No changes needed

#### 2. Remove Days Circle
- **REMOVE** the large circular element showing "X days" 
- This element should be completely removed from the layout
- The page should go directly from title/category to the reminder card

#### 3. Task Title Section
- Title color:
  - Dark mode: #ffffff
  - Light mode: #000000
- Category: Remove pill background, show as plain colored text
  - Font size: 13px
  - Font weight: 600
  - Color: Use existing category color (e.g., #1ABC9C for HOME)
  - Text transform: uppercase
  - Letter spacing: 0.5px

#### 4. Action Button (New)
- Add between reminder section and notes section
- Button style:
  - Width: 100%
  - Padding: 14px
  - Dark mode:
    - Background: rgba(52, 199, 89, 0.15)
    - Border: 1px solid rgba(52, 199, 89, 0.3)
    - Color: #34C759
  - Light mode:
    - Background: rgba(52, 199, 89, 0.1)
    - Border: 1px solid rgba(52, 199, 89, 0.25)
    - Color: #28A745 (darker green for contrast)
  - Border radius: 12px
  - Font size: 16px
  - Font weight: 600
  - Text: "Mark Complete"
- Margin: 0 20px 24px (to match page padding)
- On tap: Should trigger existing "mark complete" functionality

#### 5. Reminder Section
- Change label from "Reminder Interval" to just "Interval"
- Keep all other styling the same

#### 6. Notes Section (New)
- Add after the action button, before Stats
- Section header:
  - "Notes" title (20px, font-weight 600)
  - Dark mode color: #ffffff
  - Light mode color: #000000
  - No "Edit" link when empty
  - Margin bottom: 12px

- Empty state: Three action buttons in a row
  - Container:
    - Dark mode: Background: rgba(255, 255, 255, 0.05)
    - Light mode: Background: rgba(0, 0, 0, 0.03)
    - Border radius: 12px
    - Padding: 16px
    - Display: flex
    - Gap: 8px
  
  - Each button (Note, Speak, Photo):
    - Flex: 1 (equal width)
    - Padding: 12px
    - Dark mode:
      - Background: rgba(255, 255, 255, 0.05)
      - Border: 1px solid rgba(255, 255, 255, 0.1)
    - Light mode:
      - Background: rgba(0, 0, 0, 0.02)
      - Border: 1px solid rgba(0, 0, 0, 0.08)
    - Border radius: 8px
    - Display: flex column, centered
    - Gap: 6px between icon and label
    
  - Icon styling:
    - Width/height: 24px
    - Dark mode: Stroke: rgba(255, 255, 255, 0.6)
    - Light mode: Stroke: rgba(0, 0, 0, 0.5)
    - Stroke width: 2
    
  - "Speak" button special: Add AI sparkle indicator
    - Position: absolute, top-right of icon
    - Top: -4px, Right: -4px
    - Width/height: 12px
    - Fill: #FFD60A (gold star)
    
  - Label styling:
    - Font size: 13px
    - Font weight: 500
    - Dark mode: Color: rgba(255, 255, 255, 0.7)
    - Light mode: Color: rgba(0, 0, 0, 0.6)
    - Text align: center

- Button order: Note, Speak, Photo
- For now, buttons should not do anything (will wire up in Stage 2-3)

#### 6. Stats Section
- Convert from collapsible to navigation item (NOT removed - just changed to nav link)
- Remove toggle/expand functionality
- Remove the expanded stats content (Average, Total, Shortest numbers)
- New style:
  - Display: flex, space-between
  - Dark mode: Background: rgba(255, 255, 255, 0.05)
  - Light mode: Background: rgba(0, 0, 0, 0.03)
  - Border radius: 12px
  - Padding: 16px
  - Looks like a navigation item
  
- Right side: Add chevron icon (>)
  - Width/height: 20px
  - Dark mode: Stroke: white, Opacity: 0.4
  - Light mode: Stroke: black, Opacity: 0.3
  - Points right (9 18 15 12 9 6)

- On tap: Should navigate to stats page (or show "Stats page not yet implemented" toast)

#### 7. History Section
- Update to UPS-style timeline with dots and lines
- Structure:
  - Each history item has two parts:
    1. Timeline dot container (24px wide, flex-shrink: 0)
       - Dot: 10px circle, #0A84FF background
       - Vertical line: 2px wide
         - Dark mode: rgba(255, 255, 255, 0.1)
         - Light mode: rgba(0, 0, 0, 0.1)
       - Line connects dots (starts 16px from top, extends to next item)
       - Last item: no line
    
    2. Content card (flex: 1)
       - Dark mode: Background: rgba(255, 255, 255, 0.05)
       - Light mode: Background: rgba(0, 0, 0, 0.03)
       - Border radius: 12px
       - Padding: 14px
       - Contains date and "ago" text
       - Date text color:
         - Dark mode: #ffffff
         - Light mode: #000000
       - "ago" text color:
         - Dark mode: rgba(255, 255, 255, 0.5)
         - Light mode: rgba(0, 0, 0, 0.5)

- Gap between dot and content: 16px
- Margin bottom between items: 24px

#### 8. Separators
- Add visual separators between major sections:
  - After Notes section (before Stats)
  - After Stats section (before History)
- Style:
  - Height: 1px
  - Dark mode: rgba(255, 255, 255, 0.1)
  - Light mode: rgba(0, 0, 0, 0.08)
  - Margin: 24px 20px

### File Locations
- Main component: `src/components/TaskDetail.tsx` (or similar)
- May need to update related styling files

### Testing Checklist
- [ ] Large days circle is completely removed
- [ ] Page flows from title/category directly to reminder card
- [ ] Category displays as colored text (no pill background)
- [ ] "Interval" label (not "Reminder Interval")
- [ ] Green "Mark Complete" button appears and triggers completion
- [ ] Notes section displays with three buttons
- [ ] AI sparkle appears on Speak button
- [ ] Stats section converted to navigation item (not removed)
- [ ] Stats shows chevron and navigates or shows placeholder
- [ ] Stats no longer shows expanded Average/Total/Shortest
- [ ] History uses timeline design with dots and lines
- [ ] All spacing and colors match design
- [ ] Light mode rendering looks correct
- [ ] Dark mode rendering looks correct
- [ ] Theme switching works properly

---

### Cursor Prompt for Stage 1

```
I need to update the task detail page UI with proper light and dark mode support. Here are the specific changes:

CURRENT FILE: [paste the current TaskDetail component file path and relevant code]

VISUAL REFERENCE: I have an HTML mockup showing the exact design. Key changes:

1. REMOVE THE LARGE DAYS CIRCLE:
   - Delete the circular element that shows "X days" at the top of the page
   - Page should go directly from title/category to the reminder card
   - This is a complete removal, not just hiding

2. CATEGORY STYLING: Change from pill background to plain colored text
   - Remove background and border
   - Keep category color, make text uppercase
   - Font: 13px, weight 600, letter-spacing 0.5px

3. TITLE COLOR:
   - Dark mode: #ffffff
   - Light mode: #000000

4. ADD ACTION BUTTON (after reminder, before notes):
   - Full width, 14px padding, border-radius: 12px
   - DARK MODE:
     - Background: rgba(52, 199, 89, 0.15)
     - Border: 1px solid rgba(52, 199, 89, 0.3)
     - Color: #34C759
   - LIGHT MODE:
     - Background: rgba(52, 199, 89, 0.1)
     - Border: 1px solid rgba(52, 199, 89, 0.25)
     - Color: #28A745
   - Text: "Mark Complete", font size 16px, weight 600
   - Should trigger existing task completion function

5. CHANGE "REMINDER INTERVAL" TO "INTERVAL"

6. ADD NEW NOTES SECTION (after action button):
   - Section header: "Notes" (20px, weight 600)
     - Dark mode: #ffffff
     - Light mode: #000000
   
   - Empty state: Container with three buttons in a row (Note, Speak, Photo)
   - Container: 12px border-radius, 16px padding, flex with 8px gap
     - DARK MODE: Background: rgba(255, 255, 255, 0.05)
     - LIGHT MODE: Background: rgba(0, 0, 0, 0.03)
   
   - Each button: flex: 1, centered column layout, 12px padding
     - DARK MODE:
       - Background: rgba(255, 255, 255, 0.05)
       - Border: 1px solid rgba(255, 255, 255, 0.1)
     - LIGHT MODE:
       - Background: rgba(0, 0, 0, 0.02)
       - Border: 1px solid rgba(0, 0, 0, 0.08)
   
   - Icons: 24x24px, stroke-width: 2
     - DARK MODE: Stroke: rgba(255, 255, 255, 0.6)
     - LIGHT MODE: Stroke: rgba(0, 0, 0, 0.5)
   
   - Labels: 13px, weight 500
     - DARK MODE: Color: rgba(255, 255, 255, 0.7)
     - LIGHT MODE: Color: rgba(0, 0, 0, 0.6)
   
   - IMPORTANT: "Speak" button needs gold sparkle (★) overlay on icon top-right
     - Sparkle: 12x12px, position absolute, top: -4px, right: -4px, fill: #FFD60A
   
   - Buttons don't need to do anything yet (just visual)
   - Order: Note (pencil icon), Speak (microphone icon + sparkle), Photo (image icon)

7. UPDATE STATS SECTION:
   - Change from collapsible to navigation link
   - Display: flex space-between, padding: 16px, border-radius: 12px
     - DARK MODE: Background: rgba(255, 255, 255, 0.05)
     - LIGHT MODE: Background: rgba(0, 0, 0, 0.03)
   
   - Add right-chevron (>) icon: 20px
     - DARK MODE: Stroke white, opacity: 0.4
     - LIGHT MODE: Stroke black, opacity: 0.3
   
   - Remove toggle/expand functionality
   - On click: show toast "Stats page coming soon"

8. UPDATE HISTORY TO TIMELINE STYLE:
   - Each item: flex layout with dot container (24px) + content card
   - Dot: 10px circle, #0A84FF
   - Vertical line: 2px wide, connects dots (starts 16px from top)
     - DARK MODE: rgba(255, 255, 255, 0.1)
     - LIGHT MODE: rgba(0, 0, 0, 0.1)
   - Last item has no line
   
   - Content card: 12px radius, 14px padding
     - DARK MODE: Background: rgba(255, 255, 255, 0.05)
     - LIGHT MODE: Background: rgba(0, 0, 0, 0.03)
   
   - Date text:
     - DARK MODE: #ffffff
     - LIGHT MODE: #000000
   
   - "ago" text:
     - DARK MODE: rgba(255, 255, 255, 0.5)
     - LIGHT MODE: rgba(0, 0, 0, 0.5)
   
   - 16px gap between dot and content, 24px between items

9. ADD SEPARATORS:
   - Height: 1px, margin: 24px 20px
   - Between: Notes→Stats and Stats→History
   - DARK MODE: rgba(255, 255, 255, 0.1)
   - LIGHT MODE: rgba(0, 0, 0, 0.08)

IMPORTANT: Ensure all colors properly support both light and dark mode using your app's theme system. Test both modes thoroughly.

Please update the component to match this design. Keep all existing functionality for task completion, editing, etc. Just update the visual layout and styling with proper theme support.
```

---

## Stage 2: Implement Add Note Modal

### Objective
Implement the "Note" button functionality with a modal for adding text notes. This includes saving notes and displaying them in the Notes section.

### Changes Required

#### 1. Create Note Modal Component
- Bottom sheet modal (slides up from bottom)
- Structure:
  - Drag handle: 36px wide, 5px tall, rounded, centered
    - Dark mode: rgba(255, 255, 255, 0.3)
    - Light mode: rgba(0, 0, 0, 0.2)
  - Header: flex space-between
    - Title: "Add Note" (22px, weight 700)
      - Dark mode: #ffffff
      - Light mode: #000000
    - Close button: 32px circle
      - Dark mode: Background: rgba(255, 255, 255, 0.1)
      - Light mode: Background: rgba(0, 0, 0, 0.05)
      - X icon: 16x16px
        - Dark mode: rgba(255, 255, 255, 0.8)
        - Light mode: rgba(0, 0, 0, 0.6)
  - Content area with text input
  - Action buttons at bottom
  - Modal background:
    - Dark mode: #2C2C2E
    - Light mode: #FFFFFF
  - Backdrop:
    - Dark mode: rgba(0, 0, 0, 0.5) with backdrop-filter blur(8px)
    - Light mode: rgba(0, 0, 0, 0.3) with backdrop-filter blur(8px)

#### 2. Text Input
- Label: "Note" (13px, weight 500, uppercase, letter-spacing 0.5px)
  - Dark mode: rgba(255, 255, 255, 0.6)
  - Light mode: rgba(0, 0, 0, 0.5)
- Textarea:
  - Dark mode:
    - Background: rgba(255, 255, 255, 0.1)
    - Border: 1px solid rgba(255, 255, 255, 0.15)
    - Color: #ffffff
    - Placeholder: rgba(255, 255, 255, 0.4)
    - Focus border: #0A84FF
    - Focus background: rgba(255, 255, 255, 0.12)
  - Light mode:
    - Background: rgba(0, 0, 0, 0.03)
    - Border: 1px solid rgba(0, 0, 0, 0.1)
    - Color: #000000
    - Placeholder: rgba(0, 0, 0, 0.3)
    - Focus border: #0A84FF
    - Focus background: rgba(0, 0, 0, 0.05)
  - Border radius: 12px
  - Font size: 16px
  - Padding: 14px 16px
  - Min height: 100px
  - Placeholder: "Add details about this task..."
- Helper text below: "Add any helpful information or reminders" (13px)
  - Dark mode: rgba(255, 255, 255, 0.5)
  - Light mode: rgba(0, 0, 0, 0.4)

#### 3. Modal Actions
- Two buttons: Cancel and Save
- Flex layout, gap: 12px
- Cancel:
  - Dark mode:
    - Background: rgba(255, 255, 255, 0.1)
    - Color: #ffffff
  - Light mode:
    - Background: rgba(0, 0, 0, 0.05)
    - Color: #000000
- Save:
  - Background: #0A84FF (both modes)
  - Color: #ffffff (both modes)
- Both: 14px padding, 12px border-radius, 16px font size, weight 600

#### 4. Data Structure
Add to task object:
```typescript
notes: {
  text?: string;
  voiceSummaries?: string[];
  photos?: string[];
}
```

#### 5. Display Logic
When notes exist:
- Remove the three action buttons
- Add "Edit" link in section header (next to "Notes")
  - Color: #0A84FF (both modes)
  - Font: 15px, weight 500
- Show notes content card:
  - Dark mode: Background: rgba(255, 255, 255, 0.05)
  - Light mode: Background: rgba(0, 0, 0, 0.03)
  - Border radius: 12px
  - Padding: 16px
  - Text note: 15px, line-height 1.5
    - Dark mode: rgba(255, 255, 255, 0.85)
    - Light mode: rgba(0, 0, 0, 0.85)

#### 6. State Management
- Modal open/closed state
- Form data (note text)
- Save to task's notes object
- Clear form on successful save
- Close modal on save or cancel

### Testing Checklist
- [ ] Tapping "Note" button opens modal
- [ ] Modal slides up from bottom with backdrop
- [ ] Text input is functional and properly styled
- [ ] Close button closes modal
- [ ] Cancel button closes modal without saving
- [ ] Save button saves note and closes modal
- [ ] Note displays in Notes section after saving
- [ ] Three action buttons disappear when note exists
- [ ] "Edit" link appears when note exists
- [ ] Note persists when navigating away and back
- [ ] Modal properly themed in light mode
- [ ] Modal properly themed in dark mode

---

### Cursor Prompt for Stage 2

```
I need to implement the "Add Note" functionality with proper light/dark mode support.

CURRENT STATE: The Notes section has three action buttons (Note, Speak, Photo) from Stage 1. Now we need to make the "Note" button functional.

REQUIREMENTS:

1. CREATE MODAL COMPONENT for adding notes:
   - Bottom sheet style (slides up from bottom)
   - Border-radius: 24px 24px 0 0, padding: 20px, max-height: 85%
   - DARK MODE: Background: #2C2C2E
   - LIGHT MODE: Background: #FFFFFF
   - Backdrop with blur:
     - DARK MODE: rgba(0, 0, 0, 0.5)
     - LIGHT MODE: rgba(0, 0, 0, 0.3)
     - backdrop-filter: blur(8px)
   
   MODAL HEADER:
   - Drag handle: 36px wide, 5px tall, rounded, centered, 20px margin-bottom
     - DARK MODE: rgba(255, 255, 255, 0.3)
     - LIGHT MODE: rgba(0, 0, 0, 0.2)
   
   - Flex space-between layout:
     - Title: "Add Note" (22px, weight 700)
       - DARK MODE: #ffffff
       - LIGHT MODE: #000000
     
     - Close button: 32px circle
       - DARK MODE: Background: rgba(255, 255, 255, 0.1)
       - LIGHT MODE: Background: rgba(0, 0, 0, 0.05)
       - X icon inside: 16x16px, stroke-width 2
         - DARK MODE: rgba(255, 255, 255, 0.8)
         - LIGHT MODE: rgba(0, 0, 0, 0.6)

2. FORM CONTENT:
   - Label: "Note"
     - Font: 13px, weight 500, uppercase, letter-spacing 0.5px
     - DARK MODE: rgba(255, 255, 255, 0.6)
     - LIGHT MODE: rgba(0, 0, 0, 0.5)
     - Margin-bottom: 8px
   
   - Textarea:
     - Border-radius: 12px, font-size: 16px
     - Padding: 14px 16px, min-height: 100px, resize: vertical
     - Placeholder: "Add details about this task..."
     
     - DARK MODE:
       - Background: rgba(255, 255, 255, 0.1)
       - Border: 1px solid rgba(255, 255, 255, 0.15)
       - Color: #ffffff
       - Placeholder: rgba(255, 255, 255, 0.4)
       - Focus: border #0A84FF, background rgba(255, 255, 255, 0.12)
     
     - LIGHT MODE:
       - Background: rgba(0, 0, 0, 0.03)
       - Border: 1px solid rgba(0, 0, 0, 0.1)
       - Color: #000000
       - Placeholder: rgba(0, 0, 0, 0.3)
       - Focus: border #0A84FF, background rgba(0, 0, 0, 0.05)
   
   - Helper text below textarea:
     - Text: "Add any helpful information or reminders"
     - Font: 13px, margin-top: 8px
     - DARK MODE: rgba(255, 255, 255, 0.5)
     - LIGHT MODE: rgba(0, 0, 0, 0.4)

3. ACTION BUTTONS:
   - Container: flex layout, gap 12px, margin-top 24px
   
   - Cancel button:
     - Flex: 1, padding: 14px, border-radius: 12px
     - Font: 16px, weight 600
     - DARK MODE: Background rgba(255, 255, 255, 0.1), color white
     - LIGHT MODE: Background rgba(0, 0, 0, 0.05), color black
   
   - Save button:
     - Flex: 1, padding: 14px, border-radius: 12px
     - Background: #0A84FF, color: white (both modes)
     - Font: 16px, weight 600
     - Disabled state if textarea is empty

4. UPDATE DATA STRUCTURE:
   Add to task object:
   ```
   notes: {
     text?: string;
     voiceSummaries?: Array<string>;
     photos?: Array<string>;
   }
   ```

5. WIRE UP NOTE BUTTON:
   - Clicking "Note" button opens this modal
   - Close button closes modal
   - Cancel button closes modal without saving
   - Save button:
     - Saves textarea value to task.notes.text
     - Closes modal
     - Clears form

6. UPDATE NOTES SECTION DISPLAY:
   When task.notes.text exists:
   - HIDE the three action buttons
   - ADD "Edit" link in section header (next to "Notes" title)
     - Color: #0A84FF, font: 15px weight 500
     - For now, clicking does nothing (Stage 3)
   
   - SHOW notes content card:
     - Border-radius: 12px, padding: 16px
     - DARK MODE: Background: rgba(255, 255, 255, 0.05)
     - LIGHT MODE: Background: rgba(0, 0, 0, 0.03)
     
     - Display the text note:
       - Font: 15px, line-height: 1.5, word wrap
       - DARK MODE: rgba(255, 255, 255, 0.85)
       - LIGHT MODE: rgba(0, 0, 0, 0.85)

BEHAVIOR:
- Modal should have themed backdrop with blur
- Clicking backdrop closes modal
- Modal should animate in/out (slide up from bottom)
- Form should reset after successful save
- Note should persist when navigating away and returning to task
- All colors must properly support both light and dark mode themes

Please implement this modal and wire it up to the Note button with full theme support.
```

---

## Stage 3: Implement Edit Notes Modal

### Objective
Create the comprehensive edit modal that allows editing text notes and shows placeholders for voice summaries and photos.

### Changes Required

#### 1. Create Edit Notes Modal Component
- Similar to Add Note modal but more complex
- Title: "Edit Notes"
- Contains three sections: Note, Voice Summaries, Photos

#### 2. Note Section (Editable)
- Label: "Note" (same styling as Add Note modal)
- Textarea with existing note text pre-filled
- Same styling as Add Note modal
- Can be empty if no text note exists

#### 3. Voice Summaries Section (Placeholder)
- Label: "Voice Summaries" with AI badge
  - Label: 13px, weight 500, uppercase
    - Dark mode: rgba(255, 255, 255, 0.6)
    - Light mode: rgba(0, 0, 0, 0.5)
  - AI badge: 10px font, weight 600, black text on #FFD60A background
  - Badge: padding 3px 7px, border-radius 4px, uppercase

- If voice summaries exist (for now, this will always be empty):
  - Each summary in a card:
    - Border-radius: 8px, padding: 12px
    - Dark mode: Background: rgba(255, 255, 255, 0.08)
    - Light mode: Background: rgba(0, 0, 0, 0.05)
    - Flex layout: mic icon, text, remove button
    - Mic icon: 18x18px
      - Dark mode: rgba(255, 255, 255, 0.6)
      - Light mode: rgba(0, 0, 0, 0.5)
    - Text: 14px, line-height 1.4
      - Dark mode: rgba(255, 255, 255, 0.85)
      - Light mode: rgba(0, 0, 0, 0.85)
    - Remove button: 24px circle
      - Dark mode: rgba(255, 255, 255, 0.1)
      - Light mode: rgba(0, 0, 0, 0.05)
      - X icon: 12x12px
    - Margin-bottom: 12px between summaries

- Add button (always visible):
  - Full width, padding: 12px
  - Border-radius: 8px
  - Color: #0A84FF, font: 14px weight 500
  - Border: 1px dashed
  - Dark mode:
    - Background: rgba(255, 255, 255, 0.05)
    - Border color: rgba(255, 255, 255, 0.2)
  - Light mode:
    - Background: rgba(0, 0, 0, 0.02)
    - Border color: rgba(0, 0, 0, 0.15)
  - Icon + text: "+ Add Voice Summary" (mic icon 16px)
  - For now: clicking shows toast "Voice recording coming in Stage 4"

- Helper text: "AI will summarize what you say into text"
  - Font: 13px, margin-top: 8px
  - Dark mode: rgba(255, 255, 255, 0.5)
  - Light mode: rgba(0, 0, 0, 0.4)

#### 4. Photos Section (Placeholder)
- Label: "Photos" (same styling as Voice Summaries label)
- 3-column grid layout (gap: 8px)

- If photos exist (for now, this will always be empty):
  - Each photo: square aspect ratio
    - Border-radius: 8px
    - Dark mode: Background: rgba(255, 255, 255, 0.1)
    - Light mode: Background: rgba(0, 0, 0, 0.05)
    - Remove button overlay (top-right):
      - 24px circle, rgba(0, 0, 0, 0.7) (both modes)
      - X icon: 12x12px white
      - Position: top 4px, right 4px

- Add button (always visible):
  - Square aspect ratio (matches photo size)
  - Border-radius: 8px
  - Border: 2px dashed
  - Dark mode:
    - Background: rgba(255, 255, 255, 0.05)
    - Border color: rgba(255, 255, 255, 0.2)
  - Light mode:
    - Background: rgba(0, 0, 0, 0.02)
    - Border color: rgba(0, 0, 0, 0.15)
  - Plus icon: 24x24px
    - Dark mode: rgba(255, 255, 255, 0.5)
    - Light mode: rgba(0, 0, 0, 0.4)
  - For now: clicking shows toast "Photo picker coming in Stage 5"

#### 5. Modal Actions
- Same Cancel/Save buttons as Add Note modal
- Save button saves the edited text note
- Cancel discards changes

#### 6. Wire Up Edit Link
- Clicking "Edit" link in Notes section header opens this modal
- Pre-populate with existing note text
- After save, update the displayed note

### Testing Checklist
- [ ] "Edit" link appears when notes exist
- [ ] Clicking Edit opens modal with existing note
- [ ] Can edit existing note text
- [ ] Voice Summaries section shows placeholder
- [ ] "+ Add Voice Summary" button shows toast
- [ ] Photos section shows placeholder
- [ ] "+ Add Photo" button shows toast
- [ ] Save button updates the note
- [ ] Cancel discards changes
- [ ] Updated note displays correctly

---

### Cursor Prompt for Stage 3

```
I need to implement the "Edit Notes" modal with placeholders for voice and photo functionality.

CURRENT STATE: Stage 2 is complete. Notes can be added and display. Now we need an edit modal.

REQUIREMENTS:

1. CREATE EDIT MODAL (similar structure to Add Note modal):
   - Same bottom sheet style, backdrop, header with drag handle
   - Title: "Edit Notes" (not "Add Note")
   - Close button (X) in top right

2. NOTE SECTION (editable):
   - Label: "Note" (13px, weight 500, uppercase, rgba(255, 255, 255, 0.6))
   - Textarea with EXISTING note text pre-populated
   - Same styling as Add Note modal
   - Min-height: 100px

3. VOICE SUMMARIES SECTION (placeholder for now):
   - Label with AI badge:
     - "Voice Summaries" text (13px, weight 500, uppercase, rgba(255, 255, 255, 0.6))
     - AI badge next to it: "AI" text
       - Font: 10px, weight 600, color: #000000
       - Background: #FFD60A, padding: 3px 7px
       - Border-radius: 4px, text-transform: uppercase
       - Letter-spacing: 0.3px
   
   - Add button (dashed border style):
     - Full width, padding: 12px
     - Background: rgba(255, 255, 255, 0.05)
     - Border: 1px dashed rgba(255, 255, 255, 0.2)
     - Border-radius: 8px
     - Flex layout: mic icon (16x16px) + text
     - Color: #0A84FF, font: 14px weight 500
     - Text: "Add Voice Summary"
     - On click: show toast "Voice recording coming soon"
   
   - Helper text below:
     - "AI will summarize what you say into text"
     - Font: 13px, color: rgba(255, 255, 255, 0.5)
     - Margin-top: 8px

4. PHOTOS SECTION (placeholder for now):
   - Label: "Photos" (same styling as other labels)
   - 3-column grid layout (display: grid, grid-template-columns: repeat(3, 1fr), gap: 8px)
   
   - Add button (in grid):
     - Aspect ratio: 1:1 (square)
     - Background: rgba(255, 255, 255, 0.05)
     - Border: 2px dashed rgba(255, 255, 255, 0.2)
     - Border-radius: 8px
     - Display: flex, centered
     - Plus icon: 24x24px, stroke: rgba(255, 255, 255, 0.5), stroke-width: 2
     - On click: show toast "Photo picker coming soon"

5. SPACING BETWEEN SECTIONS:
   - Margin-bottom: 20px between each input group

6. ACTION BUTTONS (same as Add Note modal):
   - Cancel (closes modal, discards changes)
   - Save (saves text note changes, closes modal)

7. WIRE UP EDIT LINK:
   - In Notes section header, when notes exist, there's an "Edit" link
   - Clicking this link opens the Edit Notes modal
   - Modal should pre-populate with existing task.notes.text value
   - If notes.text is empty/undefined, show empty textarea

8. SAVE BEHAVIOR:
   - Save button updates task.notes.text with textarea value
   - Closes modal
   - Updated text displays in Notes section

9. CANCEL BEHAVIOR:
   - Closes modal without saving changes
   - Original note text remains unchanged

IMPORTANT: Voice summaries and photos are PLACEHOLDER UI only. They don't need to store data yet. Just show the empty state with "Add" buttons that show toast messages. We'll implement the actual functionality in Stages 4 and 5.

Please create this Edit Notes modal and wire it up to the Edit link.
```

---

## Stage 4: Voice Recording UI (Placeholder Functionality)

### Objective
Implement the voice recording modal UI with placeholder functionality. Shows the recording interface but returns dummy data instead of actual recording.

### Changes Required

#### 1. Create Voice Recording Modal
- Bottom sheet modal
- Title: "Voice Note"
- Recording interface (visual only)

#### 2. Recording Interface
- Centered layout
- Pulsing microphone visual:
  - Large circle: 120px diameter
  - Background: rgba(255, 59, 48, 0.2)
  - Border: 3px solid #FF3B30
  - Pulsing animation (scale 1 to 1.05, opacity 1 to 0.8, 1.5s ease-in-out infinite)
  - Microphone icon inside: 48x48px, #FF3B30

- Status text: "Recording" (18px, weight 600, #FF3B30)
- Timer: "0:08" (32px, weight 700, white) - static for now
- Action buttons below:
  - Cancel button: 64px circle, rgba(255, 255, 255, 0.1)
    - X icon: 20x20px
  - Stop button: 64px rounded square (border-radius: 12px), #FF3B30
    - Square icon: 24x24px white fill
- Helper text: "Tap stop when finished recording"

#### 3. Wire Up Speak Button
- Clicking "Speak" opens recording modal
- Modal shows for 2 seconds (simulating recording)
- Then automatically transitions to Voice Summary modal with dummy text

#### 4. Voice Summary Modal (from Stage 1)
- Pre-populate with placeholder summary text
- User can edit or save as-is
- On save: Add to task.notes.voiceSummaries array

#### 5. Display Voice Summaries
- In Notes section, show voice summaries after text note
- Each summary in a card:
  - Background: rgba(255, 255, 255, 0.08)
  - Border-radius: 8px, padding: 12px
  - Mic icon + text layout
  - Margin-top: 12px from previous content

#### 6. Edit Modal Updates
- Show existing voice summaries with remove buttons
- Can add more summaries
- Each summary is removable

### Testing Checklist
- [ ] "Speak" button opens recording modal
- [ ] Recording interface displays correctly
- [ ] Pulsing animation works
- [ ] After 2 seconds, transitions to summary modal
- [ ] Summary modal has placeholder text
- [ ] Can edit placeholder text
- [ ] Save adds summary to task
- [ ] Voice summaries display in Notes section
- [ ] Edit modal shows voice summaries
- [ ] Can remove voice summaries in edit modal
- [ ] Can add multiple voice summaries

---

### Cursor Prompt for Stage 4

```
I need to implement the voice recording UI with placeholder functionality (no actual recording yet).

CURRENT STATE: Stages 1-3 complete. Note adding/editing works. Now we need voice recording UI.

REQUIREMENTS:

1. CREATE RECORDING MODAL:
   - Bottom sheet style (same as other modals)
   - Title: "Voice Note"
   - Close button (X) in top right

2. RECORDING INTERFACE (centered layout, padding: 40px 20px):
   - Pulsing microphone circle:
     - Outer circle: 120px diameter, margin: 0 auto 24px
     - Background: rgba(255, 59, 48, 0.2)
     - Border: 3px solid #FF3B30
     - Border-radius: 50%
     - Display: flex, centered
     - Animation: pulse 1.5s ease-in-out infinite
       - Keyframes: 0%, 100% { transform: scale(1); opacity: 1; }
       - 50% { transform: scale(1.05); opacity: 0.8; }
     
     - Microphone icon inside:
       - Width/height: 48px
       - Stroke: #FF3B30, stroke-width: 2
       - Standard mic icon shape
   
   - Status text: "Recording"
     - Font: 18px, weight 600, color: #FF3B30
     - Margin-bottom: 8px
   
   - Timer: "0:08"
     - Font: 32px, weight 700, color: white
     - Margin-bottom: 32px
     - Static for now (placeholder)
   
   - Action buttons (flex layout, gap: 16px, justify-content: center):
     - Cancel button:
       - 64px circle, background: rgba(255, 255, 255, 0.1)
       - X icon: 20x20px, stroke: rgba(255, 255, 255, 0.8)
       - On click: close modal
     
     - Stop button:
       - Width/height: 64px, border-radius: 12px
       - Background: #FF3B30
       - Square icon inside: 24x24px, fill: white
       - On click: proceed to voice summary modal
   
   - Helper text: "Tap stop when finished recording"
     - Font: 13px, color: rgba(255, 255, 255, 0.5)
     - Margin-top: 24px

3. WIRE UP SPEAK BUTTON:
   - Clicking "Speak" button opens recording modal
   - Modal shows immediately
   
   PLACEHOLDER BEHAVIOR:
   - After 2 seconds, automatically close recording modal
   - Open Voice Summary modal with placeholder text
   - Placeholder text: "Water pressure in kitchen has been lower than usual. May need to check main line after replacing filter. Consider calling plumber if issue persists."

4. VOICE SUMMARY MODAL (reuse from earlier):
   - Title: "Voice Summary" with AI badge
   - Textarea pre-filled with placeholder summary
   - Yellow border on textarea: border-color: #FFD60A
   - Cursor auto-focused in textarea
   - Cancel/Save buttons

5. UPDATE DATA STRUCTURE:
   Modify task.notes to include:
   ```
   notes: {
     text?: string;
     voiceSummaries?: Array<string>;  // Add summaries here
     photos?: Array<string>;
   }
   ```

6. ON SAVE FROM VOICE SUMMARY MODAL:
   - Add the summary text to task.notes.voiceSummaries array
   - Close modal
   - Update Notes section display

7. DISPLAY VOICE SUMMARIES in Notes section:
   - After text note (if exists), show each voice summary:
     - Card style:
       - Background: rgba(255, 255, 255, 0.08)
       - Border-radius: 8px, padding: 12px
       - Margin-top: 12px (from previous content)
     
     - Layout: flex, gap: 10px, align-items: flex-start
       - Mic icon: 18x18px, stroke: rgba(255, 255, 255, 0.6)
         - Flex-shrink: 0, margin-top: 2px
       - Summary text: flex: 1
         - Font: 14px, line-height: 1.4
         - Color: rgba(255, 255, 255, 0.85)

8. UPDATE EDIT MODAL:
   - Voice Summaries section now shows EXISTING summaries
   - Each existing summary in a card:
     - Same style as display
     - Add remove button on right:
       - 24px circle, background: rgba(255, 255, 255, 0.1)
       - X icon: 12x12px
       - On click: remove from array
   
   - "+ Add Voice Summary" button:
     - Now actually opens recording modal
     - After recording → summary modal → save adds to array

IMPORTANT: This is still placeholder functionality. We're not actually recording audio. The recording modal just shows for 2 seconds then returns dummy text. Real recording will come later.

Please implement the voice recording UI flow with placeholder data.
```

---

## Stage 5: Photo Picker UI (Placeholder Functionality)

### Objective
Implement the photo picker modal UI with placeholder functionality. Shows the picker interface but returns dummy images instead of actual photos.

### Changes Required

#### 1. Create Photo Picker Modal
- Bottom sheet modal
- Title: "Add Photo"
- Two options: Take Photo, Choose from Library

#### 2. Picker Options
- Flex column layout, gap: 12px
- Each option:
  - Padding: 16px
  - Background: rgba(255, 255, 255, 0.1)
  - Border: 1px solid rgba(255, 255, 255, 0.15)
  - Border-radius: 12px
  - Flex layout: icon + label
  - Gap: 12px
  
- Icon container:
  - 32px square
  - Background: rgba(10, 132, 255, 0.2)
  - Border-radius: 8px
  - Centered
  - Icon: 20x20px, stroke: #0A84FF

- Label: 16px, weight 500, white

- Options:
  1. Take Photo (camera icon)
  2. Choose from Library (photo/gallery icon)

- Cancel button at bottom (no Save button needed)

#### 3. Wire Up Photo Button
- Clicking "Photo" opens picker modal
- Clicking either option:
  - Closes picker modal
  - Returns placeholder image (base64 or URL)
  - Adds to task.notes.photos array

#### 4. Display Photos
- In Notes section, show photos after voice summaries
- 3-column grid layout (gap: 8px)
- Each photo: 72x72px
  - Background: rgba(255, 255, 255, 0.1) (if loading)
  - Border-radius: 8px
  - Display actual image (or placeholder icon)

#### 5. Edit Modal Updates
- Photos section shows existing photos in 3-column grid
- Each photo has remove button overlay:
  - 24px circle, rgba(0, 0, 0, 0.7)
  - Top-right corner (4px from edges)
  - X icon: 12x12px white
- Can add more photos (up to reasonable limit, e.g., 6)
- "+ Add Photo" button in grid

### Placeholder Images
Use these placeholder image URLs or create SVG placeholders:
- `data:image/svg+xml,...` with a generic image icon
- Or use a placeholder service like `https://via.placeholder.com/72`

### Testing Checklist
- [ ] "Photo" button opens picker modal
- [ ] Two options display correctly
- [ ] Clicking option closes modal and adds photo
- [ ] Photos display in Notes section (3-column grid)
- [ ] Edit modal shows photos with remove buttons
- [ ] Can remove individual photos
- [ ] Can add multiple photos
- [ ] Grid layout handles 1-6 photos properly

---

### Cursor Prompt for Stage 5

```
I need to implement the photo picker UI with placeholder functionality (no actual camera/library access yet).

CURRENT STATE: Stages 1-4 complete. Text notes and voice summaries work. Now we need photo picker UI.

REQUIREMENTS:

1. CREATE PHOTO PICKER MODAL:
   - Bottom sheet style (same as other modals)
   - Title: "Add Photo"
   - Close button (X) in top right

2. PICKER OPTIONS (padding: 20px):
   - Container: flex column, gap: 12px
   
   - Each option card:
     - Padding: 16px
     - Background: rgba(255, 255, 255, 0.1)
     - Border: 1px solid rgba(255, 255, 255, 0.15)
     - Border-radius: 12px
     - Cursor: pointer
     - Display: flex, align-items: center, gap: 12px
     - Hover/active state: background: rgba(255, 255, 255, 0.15)
   
   - Icon container (left side):
     - Width/height: 32px
     - Background: rgba(10, 132, 255, 0.2)
     - Border-radius: 8px
     - Display: flex, centered
     - Icon inside: 20x20px, stroke: #0A84FF, stroke-width: 2
   
   - Label text: 16px, weight 500, color: white
   
   TWO OPTIONS:
   1. "Take Photo" (camera icon)
   2. "Choose from Library" (image/gallery icon)

3. ACTION BUTTONS:
   - Only Cancel button at bottom (no Save needed)
   - Cancel closes modal without selecting

4. WIRE UP PHOTO BUTTON:
   - Clicking main "Photo" button opens picker modal
   
   PLACEHOLDER BEHAVIOR when option clicked:
   - Close picker modal
   - Generate placeholder image data
   - Add to task.notes.photos array
   
   PLACEHOLDER IMAGES:
   Use base64 encoded SVG or data URL like:
   ```
   data:image/svg+xml,<svg width="72" height="72" xmlns="http://www.w3.org/2000/svg"><rect width="72" height="72" fill="%23333"/><text x="36" y="36" text-anchor="middle" fill="%23999" font-size="12">Photo {N}</text></svg>
   ```
   Or use: `https://via.placeholder.com/72/333333/999999?text=Photo+{N}`

5. UPDATE DATA STRUCTURE:
   Ensure task.notes.photos is an array of strings (URLs or base64)

6. DISPLAY PHOTOS in Notes section:
   - After voice summaries, show photos
   - Container: margin-top: 12px
   
   - Grid layout:
     - Display: grid
     - Grid-template-columns: repeat(3, 1fr)
     - Gap: 8px
   
   - Each photo:
     - Width: 72px, height: 72px (or aspect-ratio: 1)
     - Background: rgba(255, 255, 255, 0.1)
     - Border-radius: 8px
     - Overflow: hidden
     - Image: object-fit: cover, width: 100%, height: 100%

7. UPDATE EDIT MODAL - Photos section:
   - Show existing photos in 3-column grid (same styling)
   
   - Each photo has remove button overlay:
     - Position: absolute, top: 4px, right: 4px
     - Width/height: 24px, border-radius: 50%
     - Background: rgba(0, 0, 0, 0.7)
     - X icon: 12x12px, stroke: white, stroke-width: 2
     - On click: remove from photos array
   
   - "+ Add Photo" button (in grid):
     - Same square aspect ratio as photos
     - Background: rgba(255, 255, 255, 0.05)
     - Border: 2px dashed rgba(255, 255, 255, 0.2)
     - Border-radius: 8px
     - Display: flex, centered
     - Plus icon: 24x24px, stroke: rgba(255, 255, 255, 0.5)
     - On click: open photo picker modal

8. LIMIT PHOTOS (optional but recommended):
   - Max 6 photos per task
   - When limit reached, hide "+ Add Photo" button
   - Show toast if user tries to add more

IMPORTANT: This is placeholder functionality. We're not accessing the camera or photo library yet. Clicking either option just generates a placeholder image and adds it to the array. Real photo functionality will come later.

Please implement the photo picker UI flow with placeholder images.
```

---

## Summary of Stages

### Completed Stages:
1. ✅ UI Update - Visual foundation without modals
2. ✅ Add Note Modal - Text note functionality
3. ✅ Edit Notes Modal - Comprehensive editing with placeholders
4. ✅ Voice Recording UI - Placeholder recording flow
5. ✅ Photo Picker UI - Placeholder photo selection

### Future Enhancements (Not in current spec):
- Stage 6: Real voice recording with AI summarization
- Stage 7: Real photo capture and library access
- Stage 8: History item notes (same system but per-history entry)
- Stage 9: Polish and performance optimization

---

## Technical Notes

### Data Persistence
- Ensure all changes to task.notes are properly saved to your data store
- Consider implementing auto-save for notes
- Handle concurrent edits if multiple devices possible

### Performance Considerations
- Lazy load images when displaying multiple photos
- Compress images before storing
- Consider pagination if history gets very long

### Accessibility
- All modals should be keyboard accessible
- Form inputs need proper labels
- Focus management when opening/closing modals
- Screen reader announcements for actions

### Testing Strategy
After each stage:
1. Manual testing of all interactions
2. Test with empty state and populated state
3. Test navigation away and back
4. Test data persistence
5. Test on different screen sizes
6. Test dark mode if applicable

---

## Common Issues to Watch For

### Stage 1-2:
- Z-index conflicts with modals
- Text color contrast issues
- Button states (disabled, loading)
- Form validation

### Stage 3-5:
- Array mutations not triggering re-renders
- Modal backdrop clicks closing when clicking modal content
- Image display and sizing issues
- Placeholder data format mismatches

### General:
- Memory leaks from unclosed modals
- State not clearing between tasks
- Animation jank
- Focus traps in modals

# Edit Item Modal - Reminder Interval & Menu Redesign Specification

## Overview
Update the Edit Item modal to include reminder interval functionality and move destructive actions (Delete) from an inline "Danger Zone" to a three-dot overflow menu in the modal header. This provides a cleaner interface while enabling users to add, edit, or remove reminders from existing items.

## Feature Goals
- Allow users to add reminders to items that don't have them
- Enable editing of existing reminder settings
- Provide clear visibility of current reminder status and next due date
- Improve modal hierarchy by removing the Danger Zone section
- Follow mobile platform conventions for destructive actions

---

## UI Changes Summary

### Removed
- "DANGER ZONE" section
- "Delete Item" button in modal body

### Added
- Three-dot menu button in modal header
- Dropdown menu with "Delete Item" option
- "REMINDER INTERVAL" section (same as New Item modal)
- "Next due" info card (when reminder is enabled)

### Unchanged
- Item Name field
- Category selection grid
- Save Changes button
- Modal structure and spacing

---

## Three-Dot Menu

### Button Location
- Position: Top right of modal header
- Order: Three-dot button, then X button
- Gap between buttons: 8px

### Menu Button Styling
**Container:**
- Width: 40px
- Height: 40px
- Background: #F5F5F7
- Border: none
- Border radius: 50% (circle)
- Cursor: pointer
- Transition: background 0.2s

**Hover State:**
- Background: #E5E5EA

**Active State (menu open):**
- Background: #E5E5EA

**Icon:**
- Three vertical dots (more_vert icon)
- Width: 20px
- Height: 20px
- Color: #8E8E93

**SVG Code:**
```svg
<svg viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="1" fill="currentColor"/>
  <circle cx="12" cy="6" r="1" fill="currentColor"/>
  <circle cx="12" cy="18" r="1" fill="currentColor"/>
</svg>
```

### Dropdown Menu

**Container:**
- Position: absolute
- Top: 48px (below button with spacing)
- Right: 48px (aligned with button considering modal padding)
- Background: white
- Border radius: 12px
- Box shadow: 0 4px 20px rgba(0, 0, 0, 0.15)
- Min width: 200px
- Padding: 8px
- Z-index: 100

**Animation:**
- Fade in with slight scale (0.95 to 1.0)
- Duration: 200ms
- Easing: ease-out

### Delete Item Menu Option

**Container:**
- Display: flex
- Align items: center
- Gap: 12px
- Padding: 12px 16px
- Border radius: 8px
- Cursor: pointer
- Transition: background 0.2s
- Border: none
- Background: transparent
- Width: 100%
- Text align: left

**Hover State:**
- Background: #FEE (very light red)

**Icon:**
- Trash/delete icon
- Width: 20px
- Height: 20px
- Color: #EF4444 (red-500)
- Stroke width: 2

**Text:**
- Content: "Delete Item"
- Font: Inter
- Size: 16px
- Weight: 500
- Color: #EF4444 (red-500)

### Menu Behavior

**Opening:**
- Click three-dot button to open dropdown
- Menu appears below and aligned right
- Three-dot button shows active state
- Click outside menu or on X button to close

**Closing:**
- Click outside menu area
- Click X button
- Click Delete Item (after confirmation)
- Press Escape key

**Delete Confirmation:**
- Clicking "Delete Item" shows confirmation dialog
- Confirmation dialog: "Are you sure you want to delete [Item Name]? This action cannot be undone."
- Buttons: "Cancel" (secondary) and "Delete" (destructive red)

---

## Reminder Interval Section

### Location
- After Category section
- Before Save Changes button
- Same spacing as other sections (32px margin bottom)

### Components
Same as New Item modal:
1. Section label: "REMINDER INTERVAL (OPTIONAL)"
2. Toggle card
3. Expanded options (when toggle is ON)

---

## Reminder State Behaviors

### Editing Item WITHOUT Existing Reminder

**Initial State:**
- Toggle switch: OFF
- Toggle card background: #F5F5F7
- No expanded options visible

**User Enables Toggle:**
- Toggle animates to ON (blue #007AFF)
- Expanded options slide in below
- Default values populate:
  - Interval: 30
  - Unit: days
  - Notify timing: 1 week before
- No "Next due" info card (since we don't have Last Done date)

**Limitation:**
Since Last Done is not editable in Edit modal, users cannot add reminders to items that have never been completed. In this case:
- Show validation message when trying to save with reminder enabled but no Last Done date
- Message: "This item needs a completion date before you can set a reminder. Mark it as done first, then edit to add a reminder."
- Or: Disable toggle with tooltip explaining requirement

**Recommended Approach:**
- Allow toggle to be enabled
- On save attempt, show error: "Please complete this item at least once before setting a reminder"
- Keep modal open so user doesn't lose other changes
- Highlight reminder section

### Editing Item WITH Existing Reminder

**Initial State:**
- Toggle switch: ON (blue #007AFF)
- Expanded options visible immediately
- Existing values populate:
  - Interval: [saved interval value]
  - Unit: [saved unit]
  - Notify timing: [saved timing option]
- "Next due" info card visible

**Next Due Info Card:**
Shows calculated next due date based on Last Done + interval

**Container Styling:**
- Background: white
- Border radius: 8px
- Padding: 12px 16px
- Display: flex
- Align items: center
- Gap: 8px
- Margin top: 12px (below interval controls)

**Info Icon:**
- Circle with "i" inside
- Width: 20px
- Height: 20px
- Color: #007AFF
- Flex shrink: 0

**Text:**
- Content: "Next due: [formatted date]"
- Font: Inter
- Size: 14px
- Color: #000
- Date in bold weight (600) and blue color (#007AFF)

**Date Format:**
- Use: "January 14, 2026" (Month Day, Year)
- Or if within 7 days: "in 3 days" (relative)
- Or if overdue: "2 days ago" in red (#EF4444) with bold weight

**Example Formats:**
- "Next due: **January 14, 2026**" (normal)
- "Next due: **in 3 days**" (coming soon)
- "Overdue by **2 days**" (past due, red text)

### Updating Reminder Values

**When user changes interval or unit:**
- Next due date recalculates immediately
- Info card updates with new date
- No save needed yet - just preview

**When user toggles OFF:**
- Expanded options collapse
- Next due info card disappears
- Reminder will be deleted on save

**When user changes notify timing:**
- Next due date doesn't change (it's based on interval, not notification timing)
- Just updates when notification will be sent

---

## Form Validation

### Saving Without Reminder
- No validation needed
- Reminder data is cleared/removed from item

### Saving With Reminder Enabled

**If item has never been completed (no Last Done date):**
- Show error message: "This item needs to be completed at least once before you can set a reminder. Complete it first, then come back to add a reminder."
- Keep modal open
- Highlight reminder section with red border or error state
- Don't save changes

**If item has Last Done date:**
- Calculate next due: lastDone + (interval × unit)
- Save reminder data to Firebase
- Close modal
- Show success toast: "Reminder set for [item name]"

### Validation Rules
- Interval must be positive integer (min: 1)
- Unit must be one of: days, weeks, months, years
- Notify timing must be one of the four options

---

## Data Model

### Item Object Structure
Same as New Item specification, but now we're editing existing data:

```javascript
{
  id: string,
  name: string,
  category: string,
  lastDone: timestamp | null,
  
  reminder: {
    enabled: boolean,
    interval: number,
    intervalUnit: string,
    notifyTiming: string,
    nextDue: timestamp,
    lastNotified: timestamp | null
  } | null
}
```

### Loading Existing Item

**Item WITHOUT reminder:**
```javascript
// Load with reminder null or undefined
item.reminder = null;

// In component
const [reminderEnabled, setReminderEnabled] = useState(false);
const [interval, setInterval] = useState(30);
const [intervalUnit, setIntervalUnit] = useState('days');
const [notifyTiming, setNotifyTiming] = useState('1-week');
```

**Item WITH reminder:**
```javascript
// Load existing reminder values
item.reminder = {
  enabled: true,
  interval: 7,
  intervalUnit: 'days',
  notifyTiming: '3-days',
  nextDue: timestamp,
  lastNotified: null
};

// In component - populate from existing data
const [reminderEnabled, setReminderEnabled] = useState(item.reminder?.enabled || false);
const [interval, setInterval] = useState(item.reminder?.interval || 30);
const [intervalUnit, setIntervalUnit] = useState(item.reminder?.intervalUnit || 'days');
const [notifyTiming, setNotifyTiming] = useState(item.reminder?.notifyTiming || '1-week');
```

### Saving Changes

**Toggle OFF (removing reminder):**
```javascript
const itemData = {
  ...existingItemData,
  name: itemName,
  category: selectedCategory,
  reminder: null  // Clear reminder completely
};
```

**Toggle ON (adding/updating reminder):**
```javascript
const itemData = {
  ...existingItemData,
  name: itemName,
  category: selectedCategory,
  reminder: {
    enabled: true,
    interval: interval,
    intervalUnit: intervalUnit,
    notifyTiming: notifyTiming,
    nextDue: calculateNextDue(existingItemData.lastDone, interval, intervalUnit),
    lastNotified: existingItemData.reminder?.lastNotified || null
  }
};
```

**Important:** Preserve `lastNotified` when editing so we don't re-send notifications that were already sent.

---

## Accessibility

### Three-Dot Menu
- Role: button
- Aria-label: "More options"
- Aria-expanded: true/false based on menu state
- Aria-haspopup: true

### Dropdown Menu
- Role: menu
- Focus trap when open
- First item focused on open
- Escape key closes menu

### Delete Menu Item
- Role: menuitem
- Accessible via keyboard (Tab, Arrow keys)
- Enter/Space activates

### Reminder Section
Same accessibility requirements as New Item modal (see previous spec)

### Next Due Info Card
- Role: status (announces changes to screen readers)
- Aria-live: polite (announces when date changes)

---

## Mobile Considerations

### Touch Targets
- Three-dot button: 40px (adequate for touch)
- Menu items: 44px minimum height (12px padding + content)
- Dropdown positioned to avoid screen edges

### Menu Positioning
- Check viewport bounds
- If too close to right edge, shift left
- If too close to bottom, position above button

### Modal Scrolling
- Dropdown menu should overlay content (position: absolute)
- Modal body remains scrollable with menu open
- Close menu on scroll for better UX

---

## Implementation Notes

### Component State
```javascript
const EditItemModal = ({ item, onClose, onSave, onDelete }) => {
  // Basic item fields
  const [itemName, setItemName] = useState(item.name);
  const [selectedCategory, setSelectedCategory] = useState(item.category);
  
  // Menu state
  const [menuOpen, setMenuOpen] = useState(false);
  
  // Reminder state - initialize from existing item
  const [reminderEnabled, setReminderEnabled] = useState(
    item.reminder?.enabled || false
  );
  const [interval, setInterval] = useState(
    item.reminder?.interval || 30
  );
  const [intervalUnit, setIntervalUnit] = useState(
    item.reminder?.intervalUnit || 'days'
  );
  const [notifyTiming, setNotifyTiming] = useState(
    item.reminder?.notifyTiming || '1-week'
  );
  
  // Calculate next due for display
  const nextDue = useMemo(() => {
    if (!reminderEnabled || !item.lastDone) return null;
    return calculateNextDue(item.lastDone, interval, intervalUnit);
  }, [reminderEnabled, item.lastDone, interval, intervalUnit]);
  
  // ... handlers
};
```

### Three-Dot Menu Click Handler
```javascript
const handleMenuToggle = () => {
  setMenuOpen(!menuOpen);
};

const handleDeleteClick = () => {
  setMenuOpen(false);
  // Show confirmation dialog
  if (confirm(`Are you sure you want to delete "${itemName}"? This action cannot be undone.`)) {
    onDelete(item.id);
  }
};

// Close menu when clicking outside
useEffect(() => {
  if (!menuOpen) return;
  
  const handleClickOutside = (e) => {
    if (!e.target.closest('.dropdown-menu') && 
        !e.target.closest('.icon-button')) {
      setMenuOpen(false);
    }
  };
  
  document.addEventListener('click', handleClickOutside);
  return () => document.removeEventListener('click', handleClickOutside);
}, [menuOpen]);
```

### Save Handler with Validation
```javascript
const handleSave = () => {
  // Validation: If reminder enabled but no Last Done date
  if (reminderEnabled && !item.lastDone) {
    alert('This item needs to be completed at least once before you can set a reminder. Complete it first, then come back to add a reminder.');
    return;
  }
  
  const updatedItem = {
    ...item,
    name: itemName,
    category: selectedCategory,
    reminder: reminderEnabled ? {
      enabled: true,
      interval: interval,
      intervalUnit: intervalUnit,
      notifyTiming: notifyTiming,
      nextDue: calculateNextDue(item.lastDone, interval, intervalUnit),
      lastNotified: item.reminder?.lastNotified || null
    } : null,
    updatedAt: new Date()
  };
  
  onSave(updatedItem);
  onClose();
};
```

### Next Due Date Formatting
```javascript
const formatNextDue = (nextDueTimestamp) => {
  const now = new Date();
  const dueDate = new Date(nextDueTimestamp);
  const diffDays = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
  
  if (diffDays < 0) {
    // Overdue
    const overdueDays = Math.abs(diffDays);
    return {
      text: `Overdue by ${overdueDays} day${overdueDays !== 1 ? 's' : ''}`,
      style: 'overdue' // Red styling
    };
  } else if (diffDays === 0) {
    return {
      text: 'Due today',
      style: 'urgent' // Orange styling
    };
  } else if (diffDays <= 7) {
    return {
      text: `in ${diffDays} day${diffDays !== 1 ? 's' : ''}`,
      style: 'soon' // Blue styling
    };
  } else {
    return {
      text: dueDate.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      }),
      style: 'normal' // Blue styling
    };
  }
};
```

---

## Animation Specifications

### Toggle Switch
Same as New Item modal specification

### Expanded Options
```css
.expanded-options {
  max-height: 0;
  overflow: hidden;
  opacity: 0;
  transition: max-height 0.3s ease-in-out, 
              opacity 0.3s ease-in-out,
              padding 0.3s ease-in-out;
}

.expanded-options.visible {
  max-height: 700px; /* Enough for content + next due card */
  opacity: 1;
  padding: 20px;
}
```

### Dropdown Menu
```css
@keyframes menuFadeIn {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(-10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.dropdown-menu {
  animation: menuFadeIn 200ms ease-out;
}
```

### Next Due Info Card
```css
.next-due-info {
  animation: slideDown 300ms ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

---

## User Flows

### Flow 1: Add Reminder to Existing Item (No Reminder)
1. User taps item card → Edit modal opens
2. Toggle is OFF
3. User taps toggle → turns ON
4. Expanded options appear with defaults
5. User adjusts interval (e.g., 14 days)
6. User sees message: "Please complete this item first" (if no Last Done)
7. User closes modal, marks item as done on main screen
8. User opens edit again, enables reminder
9. User taps Save Changes
10. Reminder is set, modal closes

**OR** if item has been completed:
1-5. Same as above
6. No error - next due is calculated and shown
7. User taps Save Changes
8. Reminder is set, modal closes

### Flow 2: Edit Existing Reminder
1. User taps item card (has reminder) → Edit modal opens
2. Toggle is ON, existing values shown
3. Next due info card shows "Next due: January 14, 2026"
4. User changes interval from 7 to 14 days
5. Next due updates to "Next due: January 21, 2026"
6. User changes notify timing to "1 week before"
7. User taps Save Changes
8. Updated reminder saved, modal closes

### Flow 3: Remove Reminder from Item
1. User taps item card (has reminder) → Edit modal opens
2. Toggle is ON, existing values shown
3. User taps toggle → turns OFF
4. Expanded options collapse
5. User taps Save Changes
6. Reminder is deleted, modal closes

### Flow 4: Delete Item
1. User taps item card → Edit modal opens
2. User taps three-dot menu
3. Dropdown appears with "Delete Item" in red
4. User taps "Delete Item"
5. Confirmation dialog: "Are you sure you want to delete [name]?"
6. User taps "Delete"
7. Item deleted, modal closes, main screen updates

### Flow 5: Cancel Delete
1-4. Same as Flow 4
5. Confirmation dialog appears
6. User taps "Cancel"
7. Dialog closes, edit modal remains open
8. No changes made

---

## Testing Checklist

### Three-Dot Menu
- [ ] Menu button renders in correct position
- [ ] Menu icon displays correctly
- [ ] Hover state works on menu button
- [ ] Click opens dropdown menu
- [ ] Menu appears in correct position
- [ ] Menu has proper shadow and styling
- [ ] Delete item shows in red
- [ ] Hover state works on delete item
- [ ] Click outside closes menu
- [ ] Click X button closes menu
- [ ] Escape key closes menu
- [ ] Menu repositions if too close to edge

### Reminder Section - No Existing Reminder
- [ ] Toggle starts in OFF position
- [ ] Toggle animates smoothly to ON
- [ ] Default values appear (30 days, 1 week before)
- [ ] Can adjust interval number
- [ ] Can change unit dropdown
- [ ] Can select different notify timing
- [ ] No next due card appears (no Last Done)
- [ ] Validation error if trying to save with no Last Done
- [ ] Toggle OFF collapses options
- [ ] Can save without reminder (toggle OFF)

### Reminder Section - Existing Reminder
- [ ] Toggle starts in ON position
- [ ] Existing interval value displays
- [ ] Existing unit displays
- [ ] Existing notify timing selected
- [ ] Next due card shows correct date
- [ ] Next due updates when interval changes
- [ ] Next due updates when unit changes
- [ ] Next due shows "overdue" if past due (red)
- [ ] Next due shows "in X days" if within week
- [ ] Next due shows formatted date if further out
- [ ] Can change all reminder values
- [ ] Can toggle OFF to remove reminder
- [ ] Save updates reminder correctly
- [ ] Save with toggle OFF removes reminder

### Delete Functionality
- [ ] Delete opens confirmation dialog
- [ ] Confirmation shows item name
- [ ] Cancel button works
- [ ] Delete button works
- [ ] Item actually deleted from database
- [ ] Modal closes after delete
- [ ] Main screen updates after delete

### Edge Cases
- [ ] Item with no Last Done + enable reminder = error
- [ ] Item with Last Done + enable reminder = works
- [ ] Rapid toggle on/off/on works correctly
- [ ] Change values, toggle off, toggle on resets to defaults
- [ ] Edit reminder multiple times without saving
- [ ] Very large interval values (9999+)
- [ ] Modal scrolls correctly with reminder expanded
- [ ] Menu doesn't break on small screens

### Accessibility
- [ ] Three-dot menu keyboard accessible
- [ ] Menu announces open/closed state
- [ ] Delete item keyboard accessible
- [ ] Focus trapped in dropdown when open
- [ ] Escape key closes dropdown
- [ ] Reminder section keyboard accessible
- [ ] Next due info announced to screen readers
- [ ] All form controls have labels

---

## Visual Design Specifications

### Three-Dot Button
- Diameter: 40px
- Background: #F5F5F7
- Hover: #E5E5EA
- Icon color: #8E8E93
- Icon size: 20×20px

### Dropdown Menu
- Background: white (#FFFFFF)
- Border radius: 12px
- Shadow: 0 4px 20px rgba(0, 0, 0, 0.15)
- Padding: 8px
- Min width: 200px

### Delete Menu Item
- Text color: #EF4444 (red-500)
- Icon color: #EF4444 (red-500)
- Hover background: #FEE (very light red)
- Font weight: 500
- Font size: 16px

### Next Due Info Card
- Background: white (#FFFFFF)
- Border radius: 8px
- Padding: 12px 16px
- Icon color: #007AFF (normal state)
- Text size: 14px
- Date weight: 600
- Date color: #007AFF (normal), #EF4444 (overdue)

### Spacing
- Gap between three-dot and X: 8px
- Dropdown top position: 48px
- Dropdown right position: 48px
- Next due card margin top: 12px

---

## Success Metrics

### User Behavior
- % of users who edit reminders after setting them
- % of items with reminders enabled
- Average number of reminder edits per item
- % of users who remove reminders after setting

### UI Improvements
- Reduction in accidental deletes (compared to inline button)
- Time to find delete option (should be quick via menu)
- User comprehension of next due date display

### Technical
- Performance: No lag when toggling reminder
- Next due date accuracy
- Proper persistence of reminder edits

---

## Future Enhancements

### Phase 2
- Bulk edit reminders (edit multiple items at once)
- Duplicate item (add to three-dot menu)
- View history (add to three-dot menu)
- Share item (add to three-dot menu)
- Quick reminder presets ("Daily", "Weekly", "Monthly")

### Phase 3
- Snooze reminder from edit screen
- Custom notification timing
- Multiple reminders per item
- Reminder templates by category

---

## Appendix: Code Examples

### Edit Item Modal Component Structure
```jsx
const EditItemModal = ({ item, isOpen, onClose, onSave, onDelete }) => {
  // State management
  const [itemName, setItemName] = useState(item.name);
  const [selectedCategory, setSelectedCategory] = useState(item.category);
  const [menuOpen, setMenuOpen] = useState(false);
  
  // Reminder state
  const [reminderEnabled, setReminderEnabled] = useState(
    item.reminder?.enabled || false
  );
  const [interval, setInterval] = useState(
    item.reminder?.interval || 30
  );
  const [intervalUnit, setIntervalUnit] = useState(
    item.reminder?.intervalUnit || 'days'
  );
  const [notifyTiming, setNotifyTiming] = useState(
    item.reminder?.notifyTiming || '1-week'
  );
  
  // Calculate next due
  const nextDue = useMemo(() => {
    if (!reminderEnabled || !item.lastDone) return null;
    return calculateNextDue(item.lastDone, interval, intervalUnit);
  }, [reminderEnabled, item.lastDone, interval, intervalUnit]);
  
  const formattedNextDue = nextDue ? formatNextDue(nextDue) : null;
  
  // Handlers
  const handleSave = () => {
    if (reminderEnabled && !item.lastDone) {
      alert('This item needs to be completed at least once before you can set a reminder.');
      return;
    }
    
    const updatedItem = {
      ...item,
      name: itemName,
      category: selectedCategory,
      reminder: reminderEnabled ? {
        enabled: true,
        interval,
        intervalUnit,
        notifyTiming,
        nextDue: calculateNextDue(item.lastDone, interval, intervalUnit),
        lastNotified: item.reminder?.lastNotified || null
      } : null,
      updatedAt: new Date()
    };
    
    onSave(updatedItem);
    onClose();
  };
  
  const handleDelete = () => {
    setMenuOpen(false);
    if (confirm(`Are you sure you want to delete "${itemName}"?`)) {
      onDelete(item.id);
      onClose();
    }
  };
  
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalHeader>
        <h1>Edit Item</h1>
        <div className="header-buttons">
          <ThreeDotMenu 
            isOpen={menuOpen}
            onToggle={() => setMenuOpen(!menuOpen)}
            onDelete={handleDelete}
          />
          <CloseButton onClick={onClose} />
        </div>
      </ModalHeader>
      
      <ModalBody>
        <Section>
          <SectionLabel>ITEM NAME</SectionLabel>
          <Input 
            value={itemName} 
            onChange={(e) => setItemName(e.target.value)}
          />
        </Section>
        
        <Section>
          <SectionLabel>CATEGORY</SectionLabel>
          <CategoryGrid 
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />
        </Section>
        
        <Section>
          <SectionLabel>
            REMINDER INTERVAL <span>(OPTIONAL)</span>
          </SectionLabel>
          <ReminderToggleCard
            enabled={reminderEnabled}
            onToggle={() => setReminderEnabled(!reminderEnabled)}
          />
          
          {reminderEnabled && (
            <ExpandedOptions>
              <RepeatEvery
                interval={interval}
                intervalUnit={intervalUnit}
                onIntervalChange={setInterval}
                onUnitChange={setIntervalUnit}
              />
              
              {formattedNextDue && (
                <NextDueCard
                  date={formattedNextDue.text}
                  style={formattedNextDue.style}
                />
              )}
              
              <NotifyMe
                selected={notifyTiming}
                onChange={setNotifyTiming}
              />
            </ExpandedOptions>
          )}
        </Section>
      </ModalBody>
      
      <ModalFooter>
        <SaveButton onClick={handleSave}>Save Changes</SaveButton>
      </ModalFooter>
    </Modal>
  );
};
```

### Three-Dot Menu Component
```jsx
const ThreeDotMenu = ({ isOpen, onToggle, onDelete }) => {
  const menuRef = useRef(null);
  
  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onToggle();
      }
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [isOpen, onToggle]);
  
  return (
    <div className="menu-container" ref={menuRef}>
      <button 
        className={`icon-button ${isOpen ? 'active' : ''}`}
        onClick={onToggle}
        aria-label="More options"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <ThreeDotsIcon />
      </button>
      
      {isOpen && (
        <div className="dropdown-menu" role="menu">
          <button 
            className="menu-item"
            onClick={onDelete}
            role="menuitem"
          >
            <TrashIcon />
            <span>Delete Item</span>
          </button>
        </div>
      )}
    </div>
  );
};
```

### Next Due Info Card Component
```jsx
const NextDueCard = ({ date, style }) => {
  const getColorClass = (style) => {
    switch (style) {
      case 'overdue': return 'text-red';
      case 'urgent': return 'text-orange';
      case 'soon':
      case 'normal':
      default: return 'text-blue';
    }
  };
  
  return (
    <div className="next-due-info" role="status" aria-live="polite">
      <InfoIcon className={getColorClass(style)} />
      <div className="next-due-text">
        {style === 'overdue' ? '' : 'Next due: '}
        <span className={`next-due-date ${getColorClass(style)}`}>
          {date}
        </span>
      </div>
    </div>
  );
};
```

---

## Mockup References

See attached HTML mockups:
- `edit_modal_toggle_off.html` - Edit modal with reminder disabled
- `edit_modal_toggle_on.html` - Edit modal with existing reminder showing next due
- `edit_modal_menu_open.html` - Edit modal with three-dot menu open showing delete option

These mockups include complete styling and can be used as pixel-perfect references for implementation.

# Reminder Interval Feature Specification

## Overview
Add reminder interval functionality to the "New item" modal, allowing users to set optional recurring reminders for when tasks are due. This transforms Ago from passive logging to active task management.

## Feature Goals
- Enable users to set target intervals for recurring tasks
- Provide flexible notification timing options
- Maintain the app's minimal, accessible design philosophy
- Keep reminders optional to preserve the existing simple logging workflow

---

## UI Components

### 1. Reminder Interval Section
**Location:** Between "LAST DONE" section and bottom buttons in New Item modal

**Initial State (Toggle OFF):**
- Section label: "REMINDER INTERVAL (OPTIONAL)"
- Toggle card with title and subtitle
- Toggle switch in OFF position

**Expanded State (Toggle ON):**
- Toggle card remains visible with switch in ON position
- Expanded options panel appears below toggle card
- Two sub-sections: "REPEAT EVERY" and "NOTIFY ME"

---

## Section Label

**Typography:**
- Font: Inter
- Size: 12px
- Weight: 600
- Letter spacing: 0.5px
- Color: #8E8E93
- Transform: uppercase
- Margin bottom: 12px

**Content:** "REMINDER INTERVAL" with "(OPTIONAL)" in weight 400

---

## Toggle Card

### Container Styling
- Background: #F5F5F7
- Border radius: 12px
- Padding: 16px
- Display: flex
- Align items: center
- Justify content: space-between
- Cursor: pointer

### Toggle Content (Left Side)

**Title:**
- Text: "Set a reminder interval"
- Font: Inter
- Size: 17px
- Weight: 500
- Color: #000
- Margin bottom: 2px

**Subtitle:**
- Text: "Get notified when this is due"
- Font: Inter
- Size: 14px
- Color: #8E8E93

### Toggle Switch (Right Side)

**OFF State:**
- Width: 51px
- Height: 31px
- Background: #E5E5EA
- Border radius: 16px
- Transition: background 0.3s

**Knob (OFF):**
- Width: 27px
- Height: 27px
- Background: white
- Border radius: 50%
- Position: top 2px, left 2px
- Box shadow: 0 2px 4px rgba(0, 0, 0, 0.1)
- Transition: transform 0.3s

**ON State:**
- Background: #007AFF (matching primary button)

**Knob (ON):**
- Position: top 2px, right 2px (slides right)

---

## Expanded Options Panel

### Container Styling
- Background: #F5F5F7
- Border radius: 12px
- Padding: 20px
- Margin top: 16px (gap between toggle card and options)

### Option Groups
- Margin bottom: 24px
- Last child: margin bottom 0

### Option Labels
- Font: Inter
- Size: 13px
- Weight: 600
- Letter spacing: 0.3px
- Color: #8E8E93
- Transform: uppercase
- Margin bottom: 12px

---

## Repeat Every Section

### Label
- Text: "REPEAT EVERY"

### Controls Container
- Display: flex
- Gap: 12px
- Align items: center

### Number Input
- Background: white
- Border: none
- Border radius: 8px
- Padding: 12px 16px
- Font: Inter
- Size: 17px
- Weight: 600
- Width: 80px
- Text align: center
- Default value: 30

### Unit Dropdown
- Background: white
- Border: none
- Border radius: 8px
- Padding: 12px 16px (40px right for chevron)
- Font: Inter
- Size: 17px
- Flex: 1
- Appearance: none

**Chevron Icon:**
- SVG dropdown arrow
- Color: #8E8E93
- Position: right 16px center
- Size: 12px width × 8px height

**Options:**
- days (default)
- weeks
- months
- years

---

## Notify Me Section

### Label
- Text: "NOTIFY ME"

### Radio Group
- Display: flex column
- Gap: 12px

### Radio Option (Container)
- Display: flex
- Align items: center
- Padding: 12px 16px
- Background: white
- Border radius: 8px
- Cursor: pointer
- Transition: background 0.2s
- Hover state: background #F9F9F9

### Radio Circle (Unselected)
- Width: 22px
- Height: 22px
- Border: 2px solid #C7C7CC
- Border radius: 50%
- Margin right: 12px

### Radio Circle (Selected)
- Border color: #007AFF
- Inner dot: 10px circle, background #007AFF, centered

### Radio Label
- Font: Inter
- Size: 17px
- Color: #000

### Options (in order)
1. "When overdue"
2. "3 days before"
3. "1 week before" (default selected)
4. "Don't notify me"

---

## Interaction Behavior

### Toggle Switch
1. **Click toggle card** → Toggle switch animates between OFF/ON
2. **Toggle OFF → ON:**
   - Switch slides right
   - Background changes to #007AFF
   - Expanded options panel animates in below (smooth height transition)
   - Default values populate: 30 days, "1 week before" selected

3. **Toggle ON → OFF:**
   - Switch slides left
   - Background changes to #E5E5EA
   - Expanded options panel animates out (collapse height)
   - Reminder data is cleared/not saved

### Number Input
- Click to focus and edit
- Keyboard input (numbers only)
- Default: 30
- Min: 1
- No max (but reasonable limits suggested in UI)

### Unit Dropdown
- Click to open native dropdown
- Select changes unit
- Default: "days"

### Radio Options
- Click anywhere on option container to select
- Only one option can be selected at a time
- Visual feedback on selection (blue border and dot)
- Hover state for better affordance

### Modal Scrolling
- When reminder options expand, modal content may exceed viewport
- Modal should remain scrollable with `overflow-y: auto`
- Max height: 90vh

---

## Data Model

### Item Object Extension
Add new optional fields to existing item data structure:

```javascript
{
  // Existing fields
  id: string,
  name: string,
  category: string,
  lastDone: timestamp,
  
  // New reminder fields (optional)
  reminder: {
    enabled: boolean,
    interval: number,          // e.g., 30
    intervalUnit: string,      // 'days' | 'weeks' | 'months' | 'years'
    notifyTiming: string,      // 'overdue' | '3-days' | '1-week' | 'none'
    nextDue: timestamp,        // calculated: lastDone + interval
    lastNotified: timestamp    // track when last notification sent
  }
}
```

### Default Values
When toggle is enabled:
```javascript
reminder: {
  enabled: true,
  interval: 30,
  intervalUnit: 'days',
  notifyTiming: '1-week',
  nextDue: null,  // calculated on save
  lastNotified: null
}
```

When toggle is disabled or not set:
```javascript
reminder: null
// or
reminder: {
  enabled: false
}
```

---

## Calculations

### Next Due Date
```javascript
nextDue = lastDone + (interval × intervalUnit)

// Example conversions
days: interval × 24 × 60 × 60 × 1000
weeks: interval × 7 × 24 × 60 × 60 × 1000
months: interval × 30 × 24 × 60 × 60 × 1000 (approximate)
years: interval × 365 × 24 × 60 × 60 × 1000
```

### Notification Timing
```javascript
// When to send notification based on notifyTiming
'overdue': when currentDate > nextDue
'3-days': when currentDate >= (nextDue - 3 days)
'1-week': when currentDate >= (nextDue - 7 days)
'none': never send notification
```

---

## Form Validation

### When Creating Item
- **Reminder enabled but no Last Done date:**
  - Show validation error: "Please set a 'Last Done' date to enable reminders"
  - Or: Automatically set Last Done to today's date
  - Recommended: Auto-set to today for better UX

- **Interval must be positive integer:**
  - Min value: 1
  - Show error if 0 or negative

### When Toggle is Disabled
- Reminder fields are ignored/not saved
- No validation needed

---

## Accessibility

### Toggle Card
- Role: button
- Aria-label: "Set a reminder interval"
- Aria-pressed: true/false based on toggle state

### Toggle Switch
- Visual indicator of state (color change)
- Sufficient contrast in both states
- Clear animation on state change

### Radio Buttons
- Native radio input behavior
- Label associated with input
- Keyboard navigation support (arrow keys)
- Space/Enter to select

### Form Controls
- Labels associated with inputs
- Focus states visible
- Keyboard accessible (Tab navigation)

---

## Mobile Considerations

### Touch Targets
- Toggle card: Minimum 44px touch target (already 16px padding + content)
- Radio options: Minimum 44px height (12px padding + 22px circle + label)
- Number input: Large enough for finger input (44px minimum)

### Keyboard on Mobile
- Number input shows numeric keyboard
- Dropdown shows native picker UI
- Date field triggers date picker (existing behavior)

### Scrolling
- Modal must remain scrollable when keyboard is open
- Consider reducing modal padding on very small screens

---

## Implementation Notes

### State Management
```javascript
// Component state
const [reminderEnabled, setReminderEnabled] = useState(false);
const [interval, setInterval] = useState(30);
const [intervalUnit, setIntervalUnit] = useState('days');
const [notifyTiming, setNotifyTiming] = useState('1-week');

// Toggle handler
const handleToggleReminder = () => {
  setReminderEnabled(!reminderEnabled);
  if (!reminderEnabled) {
    // Reset to defaults when enabling
    setInterval(30);
    setIntervalUnit('days');
    setNotifyTiming('1-week');
  }
};
```

### Animation
```css
/* Expanded options transition */
.expanded-options {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.3s ease-in-out, padding 0.3s ease-in-out;
}

.expanded-options.visible {
  max-height: 600px; /* Large enough for content */
  padding: 20px;
}
```

### Form Submission
```javascript
const handleCreateItem = () => {
  const itemData = {
    name: itemName,
    category: selectedCategory,
    lastDone: lastDoneDate,
    reminder: reminderEnabled ? {
      enabled: true,
      interval: interval,
      intervalUnit: intervalUnit,
      notifyTiming: notifyTiming,
      nextDue: calculateNextDue(lastDoneDate, interval, intervalUnit),
      lastNotified: null
    } : null
  };
  
  // Save to Firebase
  saveItem(itemData);
};
```

### Firebase Schema
```javascript
// Firestore document structure
items/{itemId}: {
  name: "Water plants",
  category: "HOME",
  lastDone: Timestamp,
  reminder: {
    enabled: true,
    interval: 30,
    intervalUnit: "days",
    notifyTiming: "1-week",
    nextDue: Timestamp,
    lastNotified: Timestamp | null
  },
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

---

## Future Enhancements (Not in This Spec)

### Phase 2 Considerations
- Custom notification timing (e.g., "2 weeks before")
- Multiple notifications per reminder
- Notification history/log
- Snooze functionality
- Edit reminder from item detail view
- Bulk edit reminders for multiple items
- Smart suggestions based on task history
- Notification preferences (push, email, SMS)

### Phase 3 Considerations
- Recurring reminder patterns (e.g., "every Monday")
- Location-based reminders
- Shared reminders for household tasks
- Calendar integration
- Reminder analytics and insights

---

## Testing Checklist

### Functional Testing
- [ ] Toggle switch animates smoothly between states
- [ ] Expanded options appear/disappear correctly
- [ ] Default values populate when toggle is enabled
- [ ] Number input accepts only positive integers
- [ ] Unit dropdown shows all options
- [ ] Radio buttons are mutually exclusive
- [ ] Selected radio option shows visual indicator
- [ ] Form submits correctly with reminder data
- [ ] Form submits correctly without reminder (toggle off)
- [ ] Next due date calculated correctly
- [ ] Reminder data persists to Firebase

### Edge Cases
- [ ] Toggle on/off multiple times before submitting
- [ ] Change values then toggle off (should clear)
- [ ] Create item without Last Done date + reminder enabled
- [ ] Very large interval numbers (9999+ days)
- [ ] Interval value of 0 or negative
- [ ] Rapid clicking on toggle switch

### UI/UX Testing
- [ ] Modal scrolls correctly when expanded
- [ ] Animations are smooth (no jank)
- [ ] Colors match brand (#007AFF for primary actions)
- [ ] Hover states work on all interactive elements
- [ ] Focus states visible for keyboard navigation
- [ ] Touch targets are adequate on mobile
- [ ] Text is readable and properly sized
- [ ] Spacing is consistent with existing modal design

### Accessibility Testing
- [ ] Screen reader announces toggle state
- [ ] Keyboard navigation works throughout
- [ ] Focus trap works within modal
- [ ] Color contrast meets WCAG AA standards
- [ ] Radio buttons keyboard accessible
- [ ] Form validation errors announced

### Browser/Device Testing
- [ ] Chrome (desktop)
- [ ] Safari (desktop)
- [ ] Firefox (desktop)
- [ ] Safari (iOS)
- [ ] Chrome (Android)
- [ ] PWA installed on iOS
- [ ] PWA installed on Android

---

## Visual Design Assets

### Colors Used
- Primary Blue: #007AFF
- Background Gray: #F5F5F7
- Label Gray: #8E8E93
- Border Gray: #C7C7CC
- Hover Gray: #EBEBED
- Text Black: #000
- White: #FFFFFF
- Toggle Off: #E5E5EA

### Typography Scale
- Modal Title: 28px / 700
- Section Label: 12px / 600
- Toggle Title: 17px / 500
- Toggle Subtitle: 14px / 400
- Option Label: 13px / 600
- Input Text: 17px / 600 (number) or 400 (dropdown)
- Radio Label: 17px / 400

### Spacing Scale
- Section gap: 32px
- Toggle-to-options gap: 16px
- Option group gap: 24px
- Control gap: 12px
- Radio option gap: 12px

### Border Radius Scale
- Modal: 24px
- Cards: 12px
- Inputs: 8px
- Toggle switch: 16px
- Radio circle: 50%

---

## Questions for Product/Design Review

1. **Default notification timing:** Is "1 week before" the right default, or should we use "When overdue"?

2. **Interval limits:** Should we set a maximum interval (e.g., 5 years) or allow any value?

3. **Notification delivery:** What notification system will we use? (Push notifications via service worker, email, SMS?)

4. **Permission handling:** How do we request notification permissions? On first enable? On app launch?

5. **Timezone handling:** How do we handle timezones for users who travel?

6. **Reminder on past dates:** What happens if user sets Last Done to a date in the past that makes Next Due also past?

---

## Success Metrics

### User Engagement
- % of items created with reminders enabled
- % of reminders that are acted upon (item marked done)
- Average interval values by category
- Most selected notification timing

### Feature Adoption
- % of users who enable at least one reminder
- % of users with 5+ reminders set
- Retention: Do reminder users come back more often?

### Technical
- Notification delivery rate
- False notification rate (sent at wrong time)
- Performance: No impact on modal load time

---

## Development Phases

### Phase 1: UI Implementation ✓ (This Spec)
- Add toggle card and expanded options to modal
- Implement state management
- Add form validation
- Save reminder data to Firebase

### Phase 2: Notification System (Future)
- Set up notification service worker
- Request notification permissions
- Schedule and deliver notifications
- Handle notification clicks

### Phase 3: Reminder Management (Future)
- Edit reminders from item detail
- Bulk reminder operations
- Reminder list view
- Notification history

---

## Appendix A: Code Examples

### Toggle Switch Component
```jsx
const ToggleSwitch = ({ enabled, onToggle }) => {
  return (
    <button
      className={`toggle-switch ${enabled ? 'enabled' : ''}`}
      onClick={onToggle}
      role="switch"
      aria-checked={enabled}
      aria-label="Set a reminder interval"
    >
      <span className="toggle-knob" />
    </button>
  );
};
```

### Radio Group Component
```jsx
const RadioGroup = ({ options, selected, onChange, name }) => {
  return (
    <div className="radio-group" role="radiogroup">
      {options.map(option => (
        <label
          key={option.value}
          className={`radio-option ${selected === option.value ? 'selected' : ''}`}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={selected === option.value}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          <span className="radio-circle" />
          <span className="radio-label">{option.label}</span>
        </label>
      ))}
    </div>
  );
};
```

### Calculate Next Due Date
```javascript
const calculateNextDue = (lastDone, interval, unit) => {
  const lastDoneDate = new Date(lastDone);
  let milliseconds;
  
  switch (unit) {
    case 'days':
      milliseconds = interval * 24 * 60 * 60 * 1000;
      break;
    case 'weeks':
      milliseconds = interval * 7 * 24 * 60 * 60 * 1000;
      break;
    case 'months':
      // More accurate month calculation
      lastDoneDate.setMonth(lastDoneDate.getMonth() + interval);
      return lastDoneDate.getTime();
    case 'years':
      lastDoneDate.setFullYear(lastDoneDate.getFullYear() + interval);
      return lastDoneDate.getTime();
    default:
      milliseconds = interval * 24 * 60 * 60 * 1000;
  }
  
  return lastDoneDate.getTime() + milliseconds;
};
```

---

## Appendix B: Mockup References

See attached HTML mockups:
- `modal_toggle_off.html` - Initial state with toggle disabled
- `modal_toggle_on.html` - Expanded state with all options visible

These mockups include full styling and can be used as reference for exact spacing, colors, and layout.

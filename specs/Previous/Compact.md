# Ago App - Compact View Specification

**Version:** 2.0  
**Date:** January 7, 2026  
**View Type:** Compact (Minimal with Status Bar)

---

## Overview

The Compact View displays tasks in condensed cards with a colored status indicator on the left edge. This view prioritizes information density while maintaining scanability through clear visual hierarchy and color-coded urgency indicators.

**Space Efficiency:** Compact cards are approximately 50% shorter than Standard view cards, allowing users to see roughly twice as many items on screen.

---

## Card Structure

### Layout Hierarchy
```
┌─────────────────────────────────────┐
│ ▌ Task Name                [Category]│
│ ▌ Recurrence info      Status text  │
└─────────────────────────────────────┘
```

### Card Container
- **Background:** White (#FFFFFF)
- **Border Radius:** 10px
- **Padding:** 10px 14px (top/bottom left/right)
- **Margin Bottom:** 6px between cards
- **Shadow:** 0 1px 2px rgba(0,0,0,0.06)
- **Display:** Flex, align-items: center
- **Gap:** 12px (between status bar and content)
- **Min Height:** ~56px (varies slightly with content)

---

## Status Indicator Bar (Left Edge)

### Visual Specification
- **Width:** 4px
- **Height:** 36px
- **Border Radius:** 2px
- **Position:** Flex-shrink: 0 (never collapses)
- **Left Margin:** Sits at left edge of card padding

### Color States
**OVERDUE:**
- Color: #dc2626 (red)

**UPCOMING (within 30 days):**
- Color: #f59e0b (orange/amber)

**OK (30+ days out):**
- Color: #10b981 (green)

**NEUTRAL (non-recurring, no urgency):**
- Color: #d1d5db (light gray)

---

## Content Area

The content area contains two rows of information.

### Top Row - Task Name & Category

**Layout:** Flex row, space-between, align-items: baseline

#### Task Name (Left)
- **Font Size:** 15px
- **Font Weight:** 600 (semibold)
- **Color:** #111111
- **Flex:** 1 (takes available space)
- **White Space:** nowrap
- **Overflow:** hidden
- **Text Overflow:** ellipsis
- **Margin Right:** 8px (from category tag)

#### Category Tag (Right)
- **Font Size:** 9px
- **Font Weight:** 600 (semibold)
- **Text Transform:** UPPERCASE
- **Letter Spacing:** 0.5px
- **Padding:** 2px 6px
- **Border Radius:** 3px
- **Flex Shrink:** 0 (never collapses)

**Category Colors:**
- **HOME:** Background #d1f4e0, Text #0d7d4b
- **HEALTH:** Background #dbeafe, Text #1e40af
- **PEOPLE:** Background #e9d5ff, Text #6b21a8
- **CAR:** Background #fce7f3, Text #9f1239

### Bottom Row - Metadata

**Layout:** Flex row, space-between
**Margin Top:** 4px from task name row

#### Recurrence Text (Left)
- **Font Size:** 11px
- **Color:** #999999 (light gray)
- **Format:** "Every {X} {unit}" (e.g., "Every 100 days")
- **Display:** Only shown for recurring tasks, empty span for non-recurring

#### Status Text (Right)
- **Font Size:** 11px
- **Font Weight:** 600 (semibold)
- **White Space:** nowrap

**Status Text Colors:**
- **Overdue:** #b91c1c (dark red)
- **Upcoming:** #92400e (dark orange/brown)
- **OK:** #065f46 (dark green)
- **Neutral:** #666666 (medium gray)

---

## Content Display Logic

### Non-Recurring Tasks

**Recently Completed (same day):**
- Status Bar: Neutral (#d1d5db)
- Top Row: Task name + Category tag
- Bottom Row: Empty recurrence + "Today" status text
```
┌─────────────────────────────────────┐
│ ▌ Water plants                [Home]│
│ ▌                             Today │
└─────────────────────────────────────┘
```

**Completed Previously:**
- Status Bar: Neutral (#d1d5db)
- Top Row: Task name + Category tag
- Bottom Row: Empty recurrence + "{X} days ago" status text
```
┌─────────────────────────────────────┐
│ ▌ Water plants                [Home]│
│ ▌                        8 days ago │
└─────────────────────────────────────┘
```

### Recurring Tasks

**All recurring tasks show:**
- Colored status bar (based on urgency)
- Task name + Category tag
- Recurrence interval + Status text

```
┌─────────────────────────────────────┐
│ ▌ Change oil                   [Car]│
│ ▌ Every 100 days       16 days left │
└─────────────────────────────────────┘
```

---

## Status Logic

### Status Bar Color
```
if (non_recurring):
    color = neutral (#d1d5db)
else if (overdue):
    color = overdue (#dc2626)
else if (days_left < 30):
    color = upcoming (#f59e0b)
else:
    color = ok (#10b981)
```

### Status Text
```
if (non_recurring && completed_today):
    text = "Today"
else if (non_recurring):
    text = "{days_elapsed} days ago"
else if (overdue):
    text = "{days_overdue}d overdue"
else if (days_left < 30):
    text = "{days_left} days left"
else if (days_left < 365):
    text = "{weeks_left} weeks left"
else:
    text = "{years_left}y left"
```

---

## Date Formatting Rules

**Note:** In compact view, due dates are NOT displayed on the card. Only the status text (days/weeks/years left) is shown.

If implementing a detail view or tooltip, follow these date rules:
```
if (due_year == current_year):
    format = "MMM D"
    example = "Jan 23"
else:
    format = "MMM D, YYYY"
    example = "Nov 12, 2029"
```

---

## Typography System

### Font Family
Primary: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif

### Font Sizes
- **Task Name:** 15px (primary element)
- **Metadata (recurrence/status):** 11px
- **Category Tag:** 9px

### Font Weights
- **Semibold:** 600 (task name, status text, category tag)
- **Regular:** 400 (recurrence text)

### Colors
- **Primary Text:** #111111 (task name)
- **Status Text (varies by state):**
  - Overdue: #b91c1c
  - Upcoming: #92400e
  - OK: #065f46
  - Neutral: #666666
- **Secondary Text:** #999999 (recurrence)

---

## Spacing & Layout Measurements

### Card Dimensions
- **Padding:** 10px (top/bottom), 14px (left/right)
- **Gap:** 12px (between status bar and content)
- **Border Radius:** 10px
- **Margin Bottom:** 6px

### Internal Spacing
- **Task row margin-bottom:** 4px
- **Task name margin-right:** 8px (from category)

### Status Bar
- **Width:** 4px
- **Height:** 36px
- **Border Radius:** 2px

---

## Responsive Behavior

### Mobile (< 400px)
- All spacing remains consistent
- Task names truncate with ellipsis if too long
- Category tags remain visible (flex-shrink: 0)

### Tablet/Desktop
- Max width: 400px centered
- Same design, just centered in viewport

---

## Edge Cases

### Very Long Task Names
- Truncate with ellipsis after one line
- Category tag remains visible (doesn't wrap)
- Entire card is tappable for full details

### Non-Recurring Tasks
- Show empty space where recurrence would be
- Keep status text aligned to right
- Neutral gray status bar

### Tasks Due Same Day
Status text options:
- "Today" for items due today
- "16 days left" for items due in future
- "127d overdue" for overdue items

### Very Long Category Names
- Category tags should be kept short (max 8 characters)
- Consider abbreviations: "Health" → "Health", "Home" → "Home"
- No wrapping allowed

---

## Accessibility

### Touch Targets
- Entire card is tappable: minimum 44px height (met with 56px card height)
- Status bar is visual only (not interactive)
- No individual interactive elements within card

### Color Contrast
All color combinations meet WCAG AA standards:
- Status bar colors are distinct and recognizable
- Text colors have sufficient contrast on white background
- Category tags use high-contrast color pairs

### Screen Reader
```html
<div role="article" 
     aria-label="Task: {task_name}, Category: {category}, {status_text}">
  <div aria-hidden="true" class="status-indicator"></div>
  <div class="content">
    <div class="task-row">
      <h2 class="task-name">{Task Name}</h2>
      <span class="category-label" aria-label="Category: {category}">
        {CATEGORY}
      </span>
    </div>
    <div class="meta-row">
      <span aria-label="Recurrence: {recurrence}">{recurrence}</span>
      <span aria-label="Status: {status}">{status_text}</span>
    </div>
  </div>
</div>
```

### Focus States
- Card should have visible focus ring when navigated via keyboard
- Focus ring: 2px solid blue, 2px offset
- Activated on tab navigation

---

## Animation & Interaction

### Card Tap/Click
- Light highlight on press: rgba(0,0,0,0.04)
- Expand to detail view or full task view

### List Updates
- New cards fade in: 0.2s ease
- Existing cards shift: 0.2s ease
- Status bar color transitions: 0.3s ease (if status changes)

### Card Removal
- Fade out: 0.2s ease
- Collapse height to 0: 0.2s ease
- Shift remaining cards up: 0.2s ease

---

## Comparison with Standard View

| Aspect | Standard View | Compact View |
|--------|--------------|--------------|
| Card Height | ~120px (with progress) | ~56px |
| Cards per Screen | 5-6 items | 10-12 items |
| Progress Visualization | Full progress bar | Status bar color only |
| Due Date Display | Explicit date shown | Not shown (implied by status) |
| Padding | 20px all sides | 10px vertical, 14px horizontal |
| Category Display | Pill above task name | Small tag on right |
| Status Display | Badge on right | Text on bottom right |

---

## Example States

### Example 1: Non-Recurring, Completed Today
```
┌─────────────────────────────────────┐
│ ▌ Water plants                [Home]│
│ ▌                             Today │
└─────────────────────────────────────┘
Status bar: Light gray (#d1d5db)
```

### Example 2: Non-Recurring, Completed 8 Days Ago
```
┌─────────────────────────────────────┐
│ ▌ Water plants                [Home]│
│ ▌                        8 days ago │
└─────────────────────────────────────┘
Status bar: Light gray (#d1d5db)
```

### Example 3: Recurring, Due Soon
```
┌─────────────────────────────────────┐
│ ▌ Change oil                   [Car]│
│ ▌ Every 100 days       16 days left │
└─────────────────────────────────────┘
Status bar: Orange (#f59e0b)
```

### Example 4: Recurring, Overdue
```
┌─────────────────────────────────────┐
│ ▌ Wash house windows          [Home]│
│ ▌ Every 2 years        127d overdue │
└─────────────────────────────────────┘
Status bar: Red (#dc2626)
```

### Example 5: Recurring, Far Future
```
┌─────────────────────────────────────┐
│ ▌ Visit Tom                 [People]│
│ ▌ Every 4 years               3y left│
└─────────────────────────────────────┘
Status bar: Green (#10b981)
```

### Example 6: Recurring, Medium Timeline
```
┌─────────────────────────────────────┐
│ ▌ Change contacts           [Health]│
│ ▌ Every month            3 weeks left│
└─────────────────────────────────────┘
Status bar: Green (#10b981)
```

---

## Implementation Notes

### Data Model
Same as Standard View - refer to Standard View Specification for data model requirements.

### Calculated Fields
Same as Standard View, with one addition:
```typescript
interface TaskDisplayCompact extends Task {
  // ... all fields from Standard View
  statusBarColor: 'overdue' | 'upcoming' | 'ok' | 'neutral';
}
```

### Status Bar Color Calculation
```typescript
function getStatusBarColor(task: Task): string {
  if (!task.isRecurring) {
    return 'neutral';
  }
  
  if (task.daysUntilDue < 0) {
    return 'overdue';
  } else if (task.daysUntilDue < 30) {
    return 'upcoming';
  } else {
    return 'ok';
  }
}
```

### Sort Order
Same as Standard View:
1. Overdue items (most overdue first)
2. Upcoming items (soonest first)
3. Recently completed non-recurring (most recent first)
4. Far future recurring (soonest first)

---

## View Toggle Behavior

### Switching Between Views
- User can toggle between Standard and Compact views
- Toggle should be in app settings or header
- Preference should persist across sessions
- Animate transition: cards morph from one size to another (0.3s ease)

### When to Recommend Each View
**Standard View:**
- Users want to see detailed progress visualization
- Users prefer seeing explicit due dates
- Users have fewer tasks (< 20 items)

**Compact View:**
- Users have many tasks (20+ items)
- Users want to scan their full list quickly
- Users are comfortable with abbreviated information
- Users prioritize information density

---

## Future Considerations

- Dark mode color palette (adjust status bar colors for dark background)
- Swipe actions (mark complete, snooze, delete)
- Drag to reorder cards
- Pin important tasks to top
- Group by category option (with section headers)

---

**End of Specification**

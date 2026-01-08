# Ago App - Standard View Specification

**Version:** 2.0  
**Date:** January 7, 2026  
**View Type:** Standard (Full Card)

---

## Overview

The Standard View displays recurring and non-recurring tasks in full-height cards with clear visual hierarchy prioritizing task names and current status. Each card communicates urgency through color-coded badges and progress visualization where applicable.

---

## Card Structure

### Layout Hierarchy
```
┌─────────────────────────────────────┐
│ [Category Tag]          [Status]    │
│ Task Name                           │
│                                     │
│ [Recurrence]            [Due Date]  │
│ [Progress Bar]                      │
└─────────────────────────────────────┘
```

### Card Container
- **Background:** White (#FFFFFF)
- **Border Radius:** 16px
- **Padding:** 20px all sides
- **Margin Bottom:** 12px between cards
- **Shadow:** 0 1px 3px rgba(0,0,0,0.08)

---

## Card Header (Top Section)

### Left Side - Card Title Area

#### Category Tag
- **Display:** Small pill/badge above task name
- **Font Size:** 11px
- **Font Weight:** 600 (semibold)
- **Text Transform:** UPPERCASE
- **Letter Spacing:** 0.5px
- **Padding:** 4px 10px
- **Border Radius:** 6px
- **Margin Bottom:** 8px from task name

**Category Colors:**
- **HOME:** Background #d1f4e0, Text #0d7d4b
- **HEALTH:** Background #dbeafe, Text #1e40af
- **PEOPLE:** Background #e9d5ff, Text #6b21a8
- **CAR:** Background #fce7f3, Text #9f1239

#### Task Name
- **Font Size:** 22px
- **Font Weight:** 600 (semibold)
- **Color:** #111111
- **Line Height:** 1.3
- **Margin Bottom:** 4px

### Right Side - Status Badge

**Position:** Aligned to top-right of card header

#### Badge Styling
- **Font Size:** 13px
- **Font Weight:** 600 (semibold)
- **Padding:** 4px 10px
- **Border Radius:** 6px
- **White Space:** nowrap

#### Badge States & Colors

**OVERDUE:**
- Background: #fee (very light red)
- Text: #b91c1c (dark red)
- Text Format: "{X}d overdue"

**UPCOMING (within 30 days):**
- Background: #fef3c7 (light yellow)
- Text: #92400e (dark orange/brown)
- Text Format: "{X} days left"

**OK (30+ days out):**
- Background: #d1fae5 (light green)
- Text: #065f46 (dark green)
- Text Format: "{X}y left" or "{X} weeks left"

**NEUTRAL (non-recurring, no urgency):**
- Background: #f5f5f5 (light gray)
- Text: #666666 (medium gray)
- Text Format: "Today", "{X} days ago"

---

## Progress Section (Bottom Section)

**Display Condition:** Only shown for recurring tasks with due dates

### Progress Header
- **Display:** Flex row, space-between
- **Margin Top:** 14px from task name
- **Margin Bottom:** 6px from progress bar

#### Left: Recurrence Text
- **Font Size:** 13px
- **Color:** #999999 (light gray)
- **Format:** "Every {X} {unit}" (e.g., "Every 100 days", "Every 4 years")

#### Right: Due Date
- **Font Size:** 13px
- **Color:** #666666 (medium gray)
- **Font Weight:** 500 (medium)
- **Format:** "Due: {date}"

### Progress Bar

#### Container
- **Height:** 6px
- **Background:** #f0f0f0 (light gray)
- **Border Radius:** 3px
- **Overflow:** hidden

#### Fill
- **Height:** 100% of container
- **Border Radius:** 3px
- **Transition:** width 0.3s ease

**Fill Colors (match badge state):**
- Overdue: #dc2626 (red)
- Upcoming: #f59e0b (orange/amber)
- OK: #10b981 (green)

**Fill Width Calculation:**
```
width = (days_elapsed / total_days_in_interval) * 100%
Capped at 100% for overdue items
```

---

## Content Display Logic

### Non-Recurring Tasks

**Recently Completed (same day):**
- Status Badge: "Today" (neutral style)
- No progress section

**Completed Previously:**
- Status Badge: "{X} days ago" (neutral style)
- No progress section

### Recurring Tasks

**Status Badge Text Logic:**
```
if (overdue):
    "{days_overdue}d overdue"
else if (days_left < 30):
    "{days_left} days left"
else if (days_left < 365):
    "{weeks_left} weeks left"
else:
    "{years_left}y left"
```

**Progress Section:**
Always display for recurring tasks:
- Recurrence interval
- Due date
- Progress bar

---

## Date Formatting Rules

### Due Date Display
```
if (due_year == current_year):
    format = "Due: MMM D"
    example = "Due: Jan 23"
else:
    format = "Due: MMM D, YYYY"
    example = "Due: Nov 12, 2029"
```

### Last Completed Date
```
if (completed_year == current_year):
    format = "MMM D"
    example = "Dec 30"
else:
    format = "MMM D, YYYY"
    example = "Dec 30, 2025"
```

**Rationale:** If a year is visible, user immediately knows it's NOT the current year. Reduces visual clutter for near-term items.

---

## Typography System

### Font Family
Primary: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif

### Font Sizes
- **Task Name:** 22px (dominant)
- **Status Badge:** 13px
- **Recurrence/Due Date:** 13px
- **Category Tag:** 11px

### Font Weights
- **Bold/Dominant:** 600 (task name, badges, category)
- **Medium:** 500 (due date)
- **Regular:** 400 (default)

### Colors
- **Primary Text:** #111111 (task name)
- **Secondary Text:** #666666 (due date)
- **Tertiary Text:** #999999 (recurrence)

---

## Responsive Behavior

### Mobile (< 400px)
- All spacing remains consistent
- Cards span full width minus 20px padding on each side
- Font sizes remain fixed (optimized for mobile)

### Tablet/Desktop
- Max width: 400px centered
- Same design, just centered in viewport

---

## Edge Cases

### Very Long Task Names
- Allow wrapping to 2 lines
- Line height: 1.3
- After 2 lines, truncate with ellipsis

### Very Short Recurrence (e.g., "Every day")
- Still display in same format
- Progress bar may fill quickly

### Dates Far in Future (10+ years)
- Status badge: "{X}y left" (e.g., "6y left")
- Always include year in due date

### Dates Far Overdue (1+ years)
- Status badge: "{days}d overdue"
- Consider adding visual indicator if > 365 days

---

## Accessibility Notes

### Touch Targets
- Entire card is tappable: minimum 44px height
- Status badges are informational only (not interactive)

### Color Contrast
All color combinations meet WCAG AA standards:
- Category tags: tested for readability
- Status badges: high contrast text on light backgrounds
- Progress bars: distinct from background

### Screen Reader
```html
<div role="article" aria-label="Task: {task_name}, {status}">
  <span aria-label="Category: {category}">{CATEGORY}</span>
  <h2>{Task Name}</h2>
  <span aria-label="Status: {status_text}">{status}</span>
  <div aria-label="Progress: {percentage}% complete">
    <span>{recurrence}</span>
    <span>{due_date}</span>
    <div role="progressbar" aria-valuenow="{percentage}"></div>
  </div>
</div>
```

---

## Animation & Interaction

### Card Tap/Click
- Light highlight on press: rgba(0,0,0,0.05)
- Expand to detail view (spec TBD)

### Progress Bar
- Animate width changes with 0.3s ease transition
- Update in real-time if app is open at midnight

### New Card Addition
- Fade in from top: 0.2s ease
- Slide down existing cards: 0.2s ease

---

## Example States

### Example 1: Non-Recurring, Completed Today
```
┌─────────────────────────────────────┐
│ HOME                        [Today] │
│ Mow lawn                           │
└─────────────────────────────────────┘
```

### Example 2: Non-Recurring, Completed 8 Days Ago
```
┌─────────────────────────────────────┐
│ HOME                   [8 days ago] │
│ Water plants                       │
└─────────────────────────────────────┘
```

### Example 3: Recurring, Due Soon
```
┌─────────────────────────────────────┐
│ CAR                  [16 days left] │
│ Change oil                         │
│                                    │
│ Every 100 days          Due: Jan 23│
│ ████████████████░░░░                │
└─────────────────────────────────────┘
```

### Example 4: Recurring, Overdue
```
┌─────────────────────────────────────┐
│ HOME                 [127d overdue] │
│ Wash house windows                 │
│                                    │
│ Every 2 years    Due: Sep 2, 2025  │
│ ████████████████████████████████   │
└─────────────────────────────────────┘
```

### Example 5: Recurring, Far Future
```
┌─────────────────────────────────────┐
│ PEOPLE                     [3y left]│
│ Visit Tom                          │
│                                    │
│ Every 4 years   Due: Nov 12, 2029  │
│ ██░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░   │
└─────────────────────────────────────┘
```

---

## Implementation Notes

### Data Model Requirements
Each task needs:
```typescript
interface Task {
  id: string;
  name: string;
  category: 'HOME' | 'HEALTH' | 'PEOPLE' | 'CAR' | string;
  lastCompleted: Date | null;
  isRecurring: boolean;
  recurrenceInterval?: number; // in days
  recurrenceUnit?: 'days' | 'weeks' | 'months' | 'years';
  dueDate?: Date;
}
```

### Calculated Fields
```typescript
interface TaskDisplay extends Task {
  daysElapsed: number;
  daysUntilDue: number | null;
  progressPercentage: number | null;
  status: 'overdue' | 'upcoming' | 'ok' | 'neutral';
  statusText: string;
}
```

### Sort Order
Default display order (pre-sorted from backend or client logic):
1. Overdue items (most overdue first)
2. Upcoming items (soonest first)
3. Recently completed non-recurring (most recent first)
4. Far future recurring (soonest first)

---

## Future Considerations

- Dark mode color palette
- Alternative view: Compact (shorter cards)
- Filtering by category
- Search functionality
- Batch actions (mark multiple complete)

---

**End of Specification**

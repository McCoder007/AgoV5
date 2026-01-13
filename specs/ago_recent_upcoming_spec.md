# Ago - Recent/Upcoming View Toggle Specification
**Version:** 1.0  
**Date:** January 13, 2026  
**Feature:** Contextual Segmented Control for List View Switching

---

## Overview

Add a segmented control to switch between "Recent" and "Upcoming" views when the user is in List mode. This control only appears in List view and is hidden in Calendar view (which is inherently "Upcoming" focused). This makes the most common view-switching pattern (Recent ↔ Upcoming) accessible with a single tap while keeping the UI clean.

---

## Goals

1. **Discoverability:** Make Recent vs Upcoming views immediately visible and accessible
2. **Efficiency:** Enable one-tap switching between the two most common views
3. **Clarity:** Each view has a clear, consistent purpose and card structure
4. **Simplicity:** Don't clutter Calendar view with unnecessary controls

---

## User Experience Flow

### Default State
- App opens to **List view showing Recent** by default
- Segmented control visible at top: [Recent (selected)] [Upcoming]

### Switching in List View
1. User taps "Upcoming" segment
2. Smooth transition to Upcoming view
3. Cards update to show grouped future tasks
4. Selection persists until changed

### Switching to Calendar View
1. User opens hamburger menu
2. Taps "Calendar" view option
3. Calendar view loads (no segmented control visible)
4. Calendar inherently shows upcoming/due tasks

### Returning to List View
1. User opens hamburger menu
2. Taps "List" view option
3. List view loads with **last selected segment** (Recent or Upcoming)
4. Segmented control reappears

---

## UI Specifications

### Segmented Control Container

**Position:**
- Below header (search bar + hamburger menu)
- Above content area (task cards or calendar)
- Full width with 20px horizontal padding

**Spacing:**
- Top padding: 0px (flows directly from header)
- Bottom padding: 16px (space before content)
- Left/right padding: 20px

**Background:**
- Transparent (inherits app background)

### Segmented Control Component

**Dimensions:**
- Height: 36px (includes 2px padding around segments)
- Width: 100% (minus 40px for horizontal padding)
- Border radius: 10px

**Background (Dark Mode):**
- Container: #1c1c1e
- Active segment: #2c2c2e
- Inactive segment: Transparent

**Background (Light Mode):**
- Container: #e5e5ea
- Active segment: #ffffff
- Inactive segment: Transparent

**Layout:**
- Two equal-width segments
- 2px gap between segments
- 2px padding around entire control

### Individual Segments

**Typography:**
- Font family: Inter (system fallback)
- Font size: 15px
- Font weight: 600 (Semibold)
- Text alignment: Center

**Colors (Dark Mode):**
- Active text: #ffffff
- Inactive text: #666666

**Colors (Light Mode):**
- Active text: #000000
- Inactive text: #8e8e93

**States:**
- Active: Background visible, white text (dark) / black text (light)
- Inactive: Transparent background, gray text
- Hover (if web/desktop): Slight opacity increase on inactive segments
- Transition: 200ms ease for background and text color

**Touch Target:**
- Full height and width of segment
- Minimum 44px tall (iOS HIG compliance) ✓

**Labels:**
- Left segment: "Recent"
- Right segment: "Upcoming"

---

## View Behavior

### Recent View

**Purpose:** Show activity feed of completed tasks, sorted by most recent first

**Card Structure:**
```
┌─────────────────────────────────────────┐
│ [Task Title]            [2 days ago]    │
│                         [Jan 11]        │
│ [CATEGORY]              [Every 7 days]  │
└─────────────────────────────────────────┘
```

**Card Container:**
- Border radius: 16px
- Padding: 16px vertical, 20px horizontal
- Margin bottom: 12px between cards
- Border: 1px solid

**Dark Mode:**
- Background: #1a1a1a
- Border color: #2a2a2a

**Light Mode:**
- Background: #ffffff
- Border color: #e5e5ea

**Task Title (Top Left):**
- Font size: 20px
- Font weight: 600
- Color: #ffffff (dark) / #000000 (light)
- Flex: 1 (takes available space)
- Line height: 1.2

**Hero Information (Top Right):**
Structure is a vertical stack, right-aligned:

*Relative Time (Primary):*
- Font size: 15px
- Font weight: 600
- Color: #ffffff (dark) / #000000 (light)
- White-space: nowrap
- Examples: "Today", "Yesterday", "2 days ago", "1 week ago", "3 months ago"

*Exact Date (Secondary):*
- Font size: 13px
- Font weight: 400
- Color: #666666 (dark) / #8e8e93 (light)
- White-space: nowrap
- Margin top: 2px
- Examples: "Jan 11", "Dec 23, 2025"

**Bottom Row (Meta Information):**
- Display: flex
- Justify content: space-between
- Align items: center
- Gap: 16px
- Margin top: 8px (from task header)

*Category Label (Left):*
- Font size: 13px
- Font weight: 600
- Letter spacing: 0.5px
- Text transform: uppercase
- Colors by category:
  - **Home:** #5E8FD8 (dark) / #4A7DC8 (light)
  - **Fitness:** #FF6B9D (dark) / #E5538D (light)
  - **Personal:** #A78BFA (dark) / #9270E8 (light)
  - **Car:** #F59E0B (dark) / #D68A0B (light)

*Interval Text (Right):*
- Font size: 15px
- Font weight: 400
- Color: #666666 (dark) / #8e8e93 (light)
- Format: "Every 7 days", "Every 6 months", "Every 1 year"
- NO tilde (~) character

**Sorting:**
- Most recent completion first
- Chronological order (newest → oldest)

**Filtering:**
- Shows ALL tasks (no filtering by due date)
- Includes tasks completed today, yesterday, and historically

**Groupings:**
- None (pure chronological list)

**Relative Time Logic:**
| Time Range | Display Text |
|------------|--------------|
| Today | "Today" |
| Yesterday | "Yesterday" |
| 2-6 days | "2 days ago", "3 days ago", etc. |
| 7-13 days | "1 week ago" |
| 14-20 days | "2 weeks ago" |
| 21-27 days | "3 weeks ago" |
| 1-11 months | "1 month ago", "2 months ago", etc. |
| 12+ months | "1 year ago", "2 years ago", etc. |

**Note:** Use approximate, friendly language. "1 week ago" not "8 days ago". Fits the "Ago" brand and reduces anxiety.

---

### Upcoming View

**Purpose:** Show tasks that need attention, organized by urgency/due date

**Card Structure:**
```
┌─────────────────────────────────────────┐
│ [Task Title]            [1 day left]    │
│ [CATEGORY]              [Every 3 weeks] │
│                         [· Last: Dec 23]│
└─────────────────────────────────────────┘
```

**Card Container:**
- Border radius: 16px
- Padding: 16px vertical, 20px horizontal
- Margin bottom: 12px between cards
- Border: 1px solid

**Dark Mode:**
- Background: #1a1a1a
- Border color: #2a2a2a

**Light Mode:**
- Background: #ffffff
- Border color: #e5e5ea

**Task Title (Top Left):**
- Font size: 20px
- Font weight: 600
- Color: #ffffff (dark) / #000000 (light)
- Flex: 1 (takes available space)
- Line height: 1.2

**Hero Information (Top Right) - Status Badge:**
Time remaining badge with status-based color:
- Font size: 15px
- Font weight: 600
- Padding: 6px 12px
- Border radius: 8px
- White-space: nowrap
- Margin left: 12px

**Status Colors (Dark Mode):**
- **Overdue:**
  - Background: rgba(255, 59, 48, 0.15)
  - Text: #ff3b30
  - Examples: "4d overdue", "36d overdue"
  
- **Due Soon (≤7 days):**
  - Background: rgba(255, 204, 0, 0.15)
  - Text: #ffcc00
  - Examples: "1 day left", "5 days left"
  
- **Upcoming (>7 days, ≤30 days):**
  - Background: rgba(52, 199, 89, 0.15)
  - Text: #34c759
  - Examples: "3 weeks left", "25 days left"
  
- **Later (>30 days):**
  - Background: rgba(99, 99, 102, 0.15)
  - Text: #999999
  - Examples: "25 weeks left", "48 weeks left"

**Status Colors (Light Mode):**
- **Overdue:**
  - Background: rgba(255, 59, 48, 0.1)
  - Text: #ff3b30
  
- **Due Soon (≤7 days):**
  - Background: rgba(255, 204, 0, 0.15)
  - Text: #d4a000
  
- **Upcoming (>7 days, ≤30 days):**
  - Background: rgba(52, 199, 89, 0.12)
  - Text: #28a745
  
- **Later (>30 days):**
  - Background: rgba(142, 142, 147, 0.12)
  - Text: #636366

**Bottom Row (Meta Information):**
- Display: flex
- Justify content: space-between
- Align items: center
- Gap: 16px
- Margin top: 8px (from task header)

*Category Label (Left):*
- Font size: 13px
- Font weight: 600
- Letter spacing: 0.5px
- Text transform: uppercase
- Colors by category (same as Recent view):
  - **Home:** #5E8FD8 (dark) / #4A7DC8 (light)
  - **Fitness:** #FF6B9D (dark) / #E5538D (light)
  - **Personal:** #A78BFA (dark) / #9270E8 (light)
  - **Car:** #F59E0B (dark) / #D68A0B (light)

*Details (Right):*
Three-part format: `[Interval] · [Last completion]`

- Container: Display inline, font size 15px
- Interval:
  - Font weight: 400
  - Color: #666666 (dark) / #8e8e93 (light)
  - Format: "Every 5 days", "Every 90 days", "Every 3 weeks"
  - NO tilde (~) character
  
- Separator (·):
  - Margin: 0 8px (left and right)
  - Color: #444444 (dark) / #c7c7cc (light)
  
- Last Completion:
  - Font weight: 400
  - Color: #555555 (dark) / #aeaeb2 (light)
  - Format: "Last: Jan 5", "Last: Oct 12", "Last: Yesterday"

**Groupings:**
Required section headers with task counts:

1. **Overdue** (if any tasks are overdue)
2. **This Week** (due within next 7 days)
3. **Next Month** (due 8-30 days out)
4. **Later** (due >30 days out)

**Group Header Styling:**
- Font size: 22px
- Font weight: 600
- Color: #ffffff (dark) / #000000 (light)
- Margin: 32px top, 16px bottom
- Margin top: 0px for first group header
- Task count:
  - Font size: 15px
  - Font weight: 400
  - Color: #666666 (dark) / #999999 (light)
  - Margin left: 8px
  - Format: "2 tasks", "1 task"

**Sorting:**
- By urgency within each group
- Overdue: Most overdue first
- Other groups: Soonest due date first

**Filtering:**
- Only shows tasks with due dates/intervals
- Excludes tasks that were completed very recently where the next due date is far in the future (>90 days)

---

## Task Card Styling Reference

This section provides exact CSS values for implementing task cards in both views.

### Card Container (Both Views)

```css
.task-card {
  border-radius: 16px;
  padding: 16px 20px;
  margin-bottom: 12px;
  border-width: 1px;
  border-style: solid;
}

/* Dark Mode */
.task-card.dark {
  background-color: #1a1a1a;
  border-color: #2a2a2a;
}

/* Light Mode */
.task-card.light {
  background-color: #ffffff;
  border-color: #e5e5ea;
}
```

### Task Header Layout

```css
.task-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
}

.task-title {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.2;
  flex: 1;
}

/* Dark Mode */
.task-title.dark {
  color: #ffffff;
}

/* Light Mode */
.task-title.light {
  color: #000000;
}
```

### Recent View - Hero Container

```css
.recent-hero-container {
  display: flex;
  flex-direction: column;
  text-align: right;
  margin-left: 12px;
  flex-shrink: 0;
}

.recent-hero-relative {
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
}

/* Dark Mode */
.recent-hero-relative.dark {
  color: #ffffff;
}

/* Light Mode */
.recent-hero-relative.light {
  color: #000000;
}

.recent-hero-date {
  font-size: 13px;
  font-weight: 400;
  white-space: nowrap;
  margin-top: 2px;
}

/* Dark Mode */
.recent-hero-date.dark {
  color: #666666;
}

/* Light Mode */
.recent-hero-date.light {
  color: #8e8e93;
}
```

### Upcoming View - Status Badge

```css
.upcoming-hero {
  font-size: 15px;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 8px;
  white-space: nowrap;
  margin-left: 12px;
}

/* Dark Mode Status Colors */
.hero-overdue.dark {
  background-color: rgba(255, 59, 48, 0.15);
  color: #ff3b30;
}

.hero-soon.dark {
  background-color: rgba(255, 204, 0, 0.15);
  color: #ffcc00;
}

.hero-upcoming.dark {
  background-color: rgba(52, 199, 89, 0.15);
  color: #34c759;
}

.hero-later.dark {
  background-color: rgba(99, 99, 102, 0.15);
  color: #999999;
}

/* Light Mode Status Colors */
.hero-overdue.light {
  background-color: rgba(255, 59, 48, 0.1);
  color: #ff3b30;
}

.hero-soon.light {
  background-color: rgba(255, 204, 0, 0.15);
  color: #d4a000;
}

.hero-upcoming.light {
  background-color: rgba(52, 199, 89, 0.12);
  color: #28a745;
}

.hero-later.light {
  background-color: rgba(142, 142, 147, 0.12);
  color: #636366;
}
```

### Task Meta (Bottom Row)

```css
.task-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.task-category {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

/* Category Colors - Dark Mode */
.category-home.dark { color: #5E8FD8; }
.category-fitness.dark { color: #FF6B9D; }
.category-personal.dark { color: #A78BFA; }
.category-car.dark { color: #F59E0B; }

/* Category Colors - Light Mode */
.category-home.light { color: #4A7DC8; }
.category-fitness.light { color: #E5538D; }
.category-personal.light { color: #9270E8; }
.category-car.light { color: #D68A0B; }

.task-details {
  font-size: 15px;
  font-weight: 400;
}

/* Dark Mode */
.task-details.dark {
  color: #666666;
}

/* Light Mode */
.task-details.light {
  color: #8e8e93;
}
```

### Upcoming View - Details with Separator

```css
.task-details .interval {
  font-weight: 400;
}

.task-details .separator {
  margin: 0 8px;
}

/* Dark Mode */
.separator.dark {
  color: #444444;
}

/* Light Mode */
.separator.light {
  color: #c7c7cc;
}

.task-details .completion-info {
  font-weight: 400;
}

/* Dark Mode */
.completion-info.dark {
  color: #555555;
}

/* Light Mode */
.completion-info.light {
  color: #aeaeb2;
}
```

### Group Headers (Upcoming View Only)

```css
.group-header {
  font-size: 22px;
  font-weight: 600;
  margin: 32px 0 16px 0;
}

.group-header:first-of-type {
  margin-top: 0;
}

/* Dark Mode */
.group-header.dark {
  color: #ffffff;
}

/* Light Mode */
.group-header.light {
  color: #000000;
}

.task-count {
  font-size: 15px;
  font-weight: 400;
  margin-left: 8px;
}

/* Dark Mode */
.task-count.dark {
  color: #666666;
}

/* Light Mode */
.task-count.light {
  color: #999999;
}
```

---

## State Management

### Persistence Requirements

**Store in Local Storage:**
```javascript
{
  "selectedListView": "recent" | "upcoming",  // Default: "recent"
  "currentViewMode": "list" | "calendar"      // Default: "list"
}
```

**Behavior:**
- When app opens: Load `selectedListView` and `currentViewMode`
- When user switches List views: Update `selectedListView`, persist immediately
- When user switches between List/Calendar: Update `currentViewMode`, persist immediately
- When returning to List view: Restore last `selectedListView` value

### State Transitions

```
List (Recent) → tap "Upcoming" → List (Upcoming)
List (Recent) → tap Calendar → Calendar (segmented control hidden)
List (Upcoming) → tap Calendar → Calendar (segmented control hidden)
Calendar → tap List → List (restore last: Recent or Upcoming)
```

---

## Implementation Checklist

### Phase 1: UI Components

- [ ] Create `SegmentedControl` component
  - [ ] Two segments: "Recent" and "Upcoming"
  - [ ] Active/inactive states with proper styling
  - [ ] Touch/click handlers with 200ms transition
  - [ ] Accessibility: ARIA labels, keyboard navigation
  
- [ ] Add segmented control to List view layout
  - [ ] Position below header, above content
  - [ ] 20px horizontal padding
  - [ ] 16px bottom padding
  - [ ] Only render when `currentViewMode === "list"`

### Phase 2: View Logic

- [ ] Create `RecentView` component
  - [ ] Fetch all completed tasks
  - [ ] Sort by completion date (most recent first)
  - [ ] Render task cards with Recent card structure
  - [ ] Implement relative time calculation logic
  - [ ] Show exact date below relative time

- [ ] Create `UpcomingView` component
  - [ ] Fetch tasks with due dates/intervals
  - [ ] Calculate time remaining and status
  - [ ] Group tasks by urgency (Overdue, This Week, Next Month, Later)
  - [ ] Render section headers with task counts
  - [ ] Render task cards with Upcoming card structure

- [ ] Update List view controller
  - [ ] Switch between Recent/Upcoming based on selected segment
  - [ ] Smooth content transition (fade or slide)
  - [ ] Update selected segment visually

### Phase 3: State & Persistence

- [ ] Implement local storage helpers
  - [ ] `getSelectedListView()` - Default: "recent"
  - [ ] `setSelectedListView(view)` - Persist immediately
  - [ ] `getCurrentViewMode()` - Default: "list"
  - [ ] `setCurrentViewMode(mode)` - Persist immediately

- [ ] Wire up state management
  - [ ] On app launch: Load and apply saved state
  - [ ] On segment tap: Update state and persist
  - [ ] On List/Calendar switch: Update state and persist
  - [ ] On return to List: Restore last selected segment

### Phase 4: Card Structure Updates

- [ ] Update task card component to accept view type prop
- [ ] Implement Recent card layout
  - [ ] Relative time + date in top right
  - [ ] Category + interval in bottom row (same line)
  - [ ] Remove due date display
  
- [ ] Implement Upcoming card layout
  - [ ] Status badge in top right
  - [ ] Category + interval + last completion in bottom row
  - [ ] Format: "Every X · Last: [date]"

### Phase 5: Relative Time Logic

- [ ] Create `getRelativeTime(date)` utility function
  - [ ] Handle Today, Yesterday
  - [ ] Days: 2-6 days ago
  - [ ] Weeks: 1-3 weeks ago (not 8+ days)
  - [ ] Months: 1-11 months ago
  - [ ] Years: 1+ years ago
  
- [ ] Create `getExactDate(date)` utility function
  - [ ] Format: "Jan 11" (current year)
  - [ ] Format: "Dec 23, 2025" (other years)

### Phase 6: Grouping Logic (Upcoming View)

- [ ] Create task grouping function
  - [ ] Identify overdue tasks
  - [ ] Identify tasks due within 7 days
  - [ ] Identify tasks due 8-30 days out
  - [ ] Identify tasks due >30 days out
  
- [ ] Render section headers
  - [ ] Only show sections with tasks
  - [ ] Display task count per section
  - [ ] Proper spacing (32px top margin except first)

### Phase 7: Polish & Testing

- [ ] Smooth transitions between views (200-300ms fade)
- [ ] Test on both light and dark modes
- [ ] Verify color contrast ratios (WCAG AA compliance)
- [ ] Test state persistence across app restarts
- [ ] Test edge cases:
  - [ ] No completed tasks (Recent view)
  - [ ] No upcoming tasks (Upcoming view)
  - [ ] All tasks overdue
  - [ ] Mix of tasks across all groups
- [ ] Verify segmented control hides in Calendar view
- [ ] Verify segmented control reappears when returning to List

---

## Technical Notes

### Component Hierarchy
```
App
├── Header
│   ├── Logo
│   ├── Search Bar
│   └── Hamburger Menu
├── SegmentedControl (only when viewMode === "list")
│   ├── Segment (Recent)
│   └── Segment (Upcoming)
└── Content
    ├── ListView
    │   ├── RecentView (when selectedListView === "recent")
    │   │   └── TaskCard[] (Recent layout)
    │   └── UpcomingView (when selectedListView === "upcoming")
    │       ├── SectionHeader[]
    │       └── TaskCard[] (Upcoming layout)
    └── CalendarView (when viewMode === "calendar")
```

### Data Flow
1. User taps segment → Update `selectedListView` state → Persist to localStorage
2. Component re-renders based on new state
3. Appropriate view (Recent or Upcoming) loads with correct data
4. Task cards render with appropriate layout for that view

### Performance Considerations
- Fetch and cache task data once, filter/sort in views
- Lazy load task cards if list is very long (>100 items)
- Debounce any search/filter operations
- Use React.memo or similar for task card optimization

---

## Accessibility Requirements

- [ ] Segmented control has proper ARIA labels
  - `role="tablist"`
  - Each segment: `role="tab"`, `aria-selected="true|false"`
  
- [ ] Keyboard navigation supported
  - Arrow keys to switch between segments
  - Enter/Space to activate segment
  
- [ ] Screen reader announcements
  - "Recent view selected" / "Upcoming view selected"
  
- [ ] Focus indicators visible on segments
  - 2px solid blue outline when focused
  
- [ ] Color contrast meets WCAG AA standards
  - Active text: 7:1 minimum
  - Inactive text: 4.5:1 minimum
  - Status badges: 4.5:1 minimum

---

## Complete Color Reference

### Background Colors

**Dark Mode:**
- App background: #000000
- Card background: #1a1a1a
- Card border: #2a2a2a
- Segmented control container: #1c1c1e
- Active segment: #2c2c2e

**Light Mode:**
- App background: #f5f5f7
- Card background: #ffffff
- Card border: #e5e5ea
- Segmented control container: #e5e5ea
- Active segment: #ffffff

### Text Colors

**Dark Mode:**
- Primary text (titles): #ffffff
- Secondary text (dates, intervals): #666666
- Tertiary text (last completion): #555555
- Inactive segment text: #666666

**Light Mode:**
- Primary text (titles): #000000
- Secondary text (dates, intervals): #8e8e93
- Tertiary text (last completion): #aeaeb2
- Inactive segment text: #8e8e93

### Category Colors

| Category | Dark Mode | Light Mode |
|----------|-----------|------------|
| Home | #5E8FD8 | #4A7DC8 |
| Fitness | #FF6B9D | #E5538D |
| Personal | #A78BFA | #9270E8 |
| Car | #F59E0B | #D68A0B |

### Status Badge Colors (Upcoming View)

**Overdue:**
- Dark Mode: Background rgba(255, 59, 48, 0.15), Text #ff3b30
- Light Mode: Background rgba(255, 59, 48, 0.1), Text #ff3b30

**Due Soon (≤7 days):**
- Dark Mode: Background rgba(255, 204, 0, 0.15), Text #ffcc00
- Light Mode: Background rgba(255, 204, 0, 0.15), Text #d4a000

**Upcoming (8-30 days):**
- Dark Mode: Background rgba(52, 199, 89, 0.15), Text #34c759
- Light Mode: Background rgba(52, 199, 89, 0.12), Text #28a745

**Later (>30 days):**
- Dark Mode: Background rgba(99, 99, 102, 0.15), Text #999999
- Light Mode: Background rgba(142, 142, 147, 0.12), Text #636366

### Separator Colors

**Dark Mode:**
- Dot separator (·): #444444

**Light Mode:**
- Dot separator (·): #c7c7cc

---

## Future Enhancements (Not in MVP)

- Swipe gesture to switch between Recent/Upcoming
- Quick filter chips (by category) within each view
- Empty state illustrations for views with no tasks
- Slide transition animation between views
- Pull-to-refresh in Recent view to check for new completions

---

## Questions for Review

1. Should Calendar view remember if user was in Recent vs Upcoming before switching? (Current spec: Calendar is always "Upcoming")
2. What should happen if a task has no completion history? (Current: Not shown in Recent view)
3. Should "Later" group have a cutoff? (Current: Shows all tasks >30 days out)

---

## Approval

- [ ] UX review complete
- [ ] Technical review complete
- [ ] Design assets approved
- [ ] Ready for development

---

**End of Specification**

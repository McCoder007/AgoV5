# Calendar View - Technical Specification

## Overview
Add calendar view functionality to Ago, allowing users to visualize their tasks in Week or Month views with a segmented control to switch between them. Tasks are grouped into time-based sections (This Week/Month, Next Week/Month, Beyond) for easy prioritization.

---

## UI Components

### 1. View Switcher (Segmented Control)

**Location:** Below the month title, above the calendar display

**Structure:**
```
<div class="calendar-header">
  <div class="title-row">
    <div class="month-title">January 2026</div>
    <div class="compact-segment">
      <div class="segment-btn active">Week</div>
      <div class="segment-btn">Month</div>
    </div>
  </div>
  <div class="nav-row">
    <div class="nav-button">‹</div>
    <div class="nav-button">›</div>
  </div>
</div>
```

**Styling:**
- Container background: `rgba(255,255,255,0.1)`
- Border-radius: `8px`
- Padding: `2px`
- Gap between buttons: `2px`
- Button padding: `6px 16px`
- Button border-radius: `6px`
- Inactive button color: `#999`
- Active button background: `rgba(255,255,255,0.2)`
- Active button color: `#fff`
- Font-size: `13px`
- Font-weight: `500`

**Behavior:**
- Clicking a segment switches between Week and Month views
- Active state persists in user's session/local storage
- Smooth transition between views (no jarring layout shifts)

---

### 2. Month Navigation

**Location:** Second row of calendar header, right-aligned

**Styling:**
- Nav button size: `32px × 32px`
- Background: `rgba(255,255,255,0.1)`
- Border-radius: `8px`
- Arrow color: `#007AFF`
- Font-weight: `600`
- Gap between buttons: `12px`

**Behavior:**
- Left arrow (‹): Navigate to previous week/month
- Right arrow (›): Navigate to next week/month
- Updates both the calendar display and task groupings
- Updates the month/year title

---

### 3. Week View Calendar

**Structure:**
```
<div class="week-view">
  <div class="week-grid">
    <div class="week-day">
      <div class="week-day-label">SUN</div>
      <div class="week-day-number">5</div>
      <div class="week-day-dots">
        <div class="dot home"></div>
      </div>
    </div>
    <!-- Repeat for 7 days -->
  </div>
</div>
```

**Styling:**
- Container background: `rgba(255,255,255,0.05)`
- Container border-radius: `12px`
- Container padding: `12px`
- Container margin-bottom: `20px`
- Grid: 7 equal columns with `8px` gap
- Day label font-size: `11px`, color: `#666`, weight: `600`, margin-bottom: `4px`
- Day number: `40px × 40px` circle
- Day number background: `rgba(255,255,255,0.05)`
- Day number border-radius: `50%`
- Day number font-size: `16px`, weight: `500`
- Today indicator: background `#007AFF`, color `#000`
- Dots: `5px × 5px` circles with `3px` gap

**Dot Colors:**
- HOME: `#ff6b6b`
- CAR: `#4ecdc4`
- HEALTH: `#95e1d3`
- PERSONAL: `#a78bfa`
- WORK: `#fbbf24`
- (Use full 16-color category system)

---

### 4. Month View Calendar

**Structure:**
```
<div class="weekday-labels">
  <div class="weekday">S</div>
  <!-- Repeat for 7 days -->
</div>

<div class="calendar-grid">
  <div class="day">
    <div class="day-number">1</div>
    <div class="day-dots">
      <div class="dot home"></div>
    </div>
  </div>
  <!-- Repeat for 35-42 days -->
</div>
```

**Styling:**

Weekday labels:
- Grid: 7 equal columns with `4px` gap
- Padding: `0 4px`
- Margin-bottom: `8px`
- Font-size: `12px`, color: `#666`, weight: `600`
- Padding: `8px 0`

Calendar grid:
- Grid: 7 equal columns with `4px` gap
- Padding: `0 4px`
- Margin-bottom: `20px`

Day cells:
- Aspect-ratio: `1` (square)
- Background: `rgba(255,255,255,0.05)`
- Border-radius: `8px`
- Font-size: `16px`
- Padding: `4px`
- Flex direction: column, centered
- Day number margin-bottom: `2px`
- Other month opacity: `0.3`
- Today: background `rgba(0, 122, 255, 0.2)`, border `2px solid #007AFF`
- Dots: `5px × 5px` circles with `2px` gap

---

### 5. Task Grouping Sections

**Week View Groups:**
1. "This Week" - Tasks due within the currently displayed week
2. "Next Week" - Tasks due in the following week
3. "Beyond" - All tasks beyond next week

**Month View Groups:**
1. "This Month" - Tasks due within the currently displayed month
2. "Next Month" - Tasks due in the following month
3. "Beyond" - All tasks beyond next month

**Structure:**
```
<div class="task-section">
  <div class="task-section-header">
    <div class="task-section-title">This Week</div>
    <div class="task-count">2 tasks</div>
  </div>
  
  <div class="task-card">
    <div class="task-info">
      <div class="task-name">Water plants</div>
      <div class="task-meta">Due today · Last: Jan 10</div>
    </div>
    <div class="category-badge badge-home">HOME</div>
  </div>
  <!-- More tasks -->
</div>
```

**Styling:**

Section:
- Margin-bottom: `20px`

Section header:
- Display: flex, space-between
- Padding: `0 4px`
- Margin-bottom: `12px`
- Title font-size: `18px`, weight: `600`
- Count font-size: `14px`, color: `#666`

Task card:
- Background: `rgba(255,255,255,0.05)`
- Border-radius: `12px`
- Padding: `16px`
- Margin-bottom: `8px`
- Display: flex, space-between

Task name:
- Font-size: `16px`, weight: `500`
- Margin-bottom: `4px`

Task meta:
- Font-size: `13px`, color: `#666`

Category badge:
- Font-size: `11px`
- Padding: `6px 10px`
- Border-radius: `6px`
- Font-weight: `600`
- Background: `rgba(category-color, 0.2)`
- Color: `category-color`

---

## Data Logic

### Task Grouping Algorithm

**Week View:**
```javascript
function groupTasksForWeekView(tasks, currentWeekStart) {
  const thisWeekEnd = addDays(currentWeekStart, 6);
  const nextWeekStart = addDays(currentWeekStart, 7);
  const nextWeekEnd = addDays(currentWeekStart, 13);
  
  return {
    thisWeek: tasks.filter(t => t.dueDate >= currentWeekStart && t.dueDate <= thisWeekEnd),
    nextWeek: tasks.filter(t => t.dueDate >= nextWeekStart && t.dueDate <= nextWeekEnd),
    beyond: tasks.filter(t => t.dueDate > nextWeekEnd)
  };
}
```

**Month View:**
```javascript
function groupTasksForMonthView(tasks, currentMonth, currentYear) {
  const thisMonthStart = new Date(currentYear, currentMonth, 1);
  const thisMonthEnd = new Date(currentYear, currentMonth + 1, 0);
  const nextMonthStart = new Date(currentYear, currentMonth + 1, 1);
  const nextMonthEnd = new Date(currentYear, currentMonth + 2, 0);
  
  return {
    thisMonth: tasks.filter(t => t.dueDate >= thisMonthStart && t.dueDate <= thisMonthEnd),
    nextMonth: tasks.filter(t => t.dueDate >= nextMonthStart && t.dueDate <= nextMonthEnd),
    beyond: tasks.filter(t => t.dueDate > nextMonthEnd)
  };
}
```

### Calendar Display Logic

**Week View:**
- Always show exactly 7 days (Sunday - Saturday)
- Calculate which week contains "today" on initial load
- Navigation arrows move by 7 days

**Month View:**
- Show full calendar grid (35-42 cells depending on month)
- Include previous/next month days to fill grid
- Gray out other month days at 30% opacity
- Calculate which month contains "today" on initial load

### Dot Display Logic

**Week View:**
- Show all tasks with due dates matching each day
- Stack dots vertically if multiple tasks
- Maximum 3 dots visible (show "+" indicator if more)

**Month View:**
- Show all tasks with due dates matching each day
- Stack dots in a flex wrap
- Maximum 4 dots visible (show count indicator if more)

---

## Interactions

### 1. View Switching
**Trigger:** Click Week or Month segment button
**Action:**
- Switch active state on buttons
- Swap calendar display (week ↔ month)
- Recalculate task groupings for new view
- Maintain current time period (don't reset to today)
- Save preference to localStorage

### 2. Navigation
**Trigger:** Click left/right arrow buttons
**Action:**
- Week View: Move to previous/next week
- Month View: Move to previous/next month
- Update title to reflect new time period
- Recalculate all task groupings
- Update calendar display

### 3. Task Interaction
**Trigger:** Click on task card
**Action:**
- Open task detail modal (existing functionality)
- Allow mark as complete
- Allow edit

### 4. Day Selection (Future Enhancement)
**Trigger:** Click on a specific day in the calendar
**Action:**
- Highlight selected day
- Filter task list to show only tasks for that day
- Show "Clear filter" button

---

## Filter Integration

### Filter Button Indicator
- The existing filter button (≡) shows blue dot when calendar view is active
- Blue dot indicator: 
  - Position: absolute, top: `8px`, right: `8px`
  - Size: `8px × 8px`
  - Background: `#007AFF`
  - Border-radius: `50%`

### Filter Behavior
When filters are applied:
- Calendar dots only show for tasks matching the filter
- Task list sections only show filtered tasks
- "X tasks" count reflects filtered count
- Title bar shows active filter (e.g., "Ago · Home")

---

## Edge Cases

### Empty States

**No tasks this week/month:**
```html
<div class="empty-state">
  <div class="empty-icon">📅</div>
  <div class="empty-message">No tasks this week</div>
</div>
```
- Style with centered text, gray color
- Show even when section would be empty

**No tasks at all:**
- Show all three sections as empty
- Encourage user to add tasks

### Single Task States
- "1 task" (singular, not "1 tasks")
- Still show section even for single task

### Past Due Tasks
- Include in "This Week/Month" if due date is in the past but within period
- Visual indicator on task card (red accent)

### Long-term Tasks
- Tasks beyond 1 year show in "Beyond"
- Format date as full date with year (e.g., "Due Oct 16, 2027")

### Month Grid Overflow
- Some months need 6 rows (35 cells + 7 = 42 total)
- Ensure grid accommodates variable row count

---

## Accessibility

### Keyboard Navigation
- Tab through: Segment buttons → Nav buttons → Day cells → Task cards
- Enter/Space: Activate focused element
- Arrow keys: Navigate between day cells in calendar

### Screen Readers
- Announce: "Week view" or "Month view" when switching
- Announce: Month/year and navigation direction
- Day cells: "January 11, today, 1 task"
- Task count: "This week, 2 tasks"

### Touch Targets
- All interactive elements minimum 44×44px
- Adequate spacing between clickable elements

---

## Implementation Checklist

### Phase 1: Basic UI
- [ ] Create calendar header with segmented control
- [ ] Add navigation arrows
- [ ] Implement week view calendar grid
- [ ] Implement month view calendar grid
- [ ] Style today indicator
- [ ] Add weekday labels

### Phase 2: Data Integration
- [ ] Calculate current week/month on load
- [ ] Implement task grouping logic for week view
- [ ] Implement task grouping logic for month view
- [ ] Display task cards in sections
- [ ] Show task count in section headers
- [ ] Calculate and display dots on calendar days

### Phase 3: Interactions
- [ ] Segment button switching
- [ ] Navigation arrows (prev/next)
- [ ] Update title on navigation
- [ ] Persist view preference in localStorage
- [ ] Task card click to open detail modal

### Phase 4: Filter Integration
- [ ] Show blue dot on filter button when active
- [ ] Filter calendar dots by active category
- [ ] Filter task lists by active category
- [ ] Update counts based on filters

### Phase 5: Polish
- [ ] Smooth transitions between views
- [ ] Empty state handling
- [ ] Accessibility improvements
- [ ] Mobile responsiveness
- [ ] Edge case handling (past due, far future, etc.)

### Phase 6: Testing
- [ ] Test with no tasks
- [ ] Test with 1 task
- [ ] Test with many tasks (20+)
- [ ] Test month transitions (Dec → Jan)
- [ ] Test year transitions
- [ ] Test with all categories filtered
- [ ] Test navigation across multiple weeks/months
- [ ] Test today indicator updates daily

---

## Technical Notes

### State Management
Store in component state:
- `currentView`: 'week' | 'month'
- `currentDate`: Date object for currently displayed period
- `selectedDay`: Date object (null if none selected)

### Performance
- Lazy render task cards (virtualize if list > 50 tasks)
- Memoize task grouping calculations
- Debounce filter changes

### Data Requirements
Each task needs:
- `id`: unique identifier
- `name`: task name
- `dueDate`: calculated from lastCompleted + interval
- `lastCompleted`: Date object
- `category`: string matching category system
- `interval`: number (days)

### Date Calculations
Use a date library (date-fns recommended) for:
- Adding/subtracting days/months
- Start/end of week/month
- Formatting dates consistently
- Handling timezone issues

---

## Future Enhancements

### Potential Additions
- Swipe gestures for navigation (left/right)
- Long-press on day to quick-add task
- Drag-and-drop to reschedule tasks
- Mini heat map showing task density
- Export calendar to .ics format
- Sync with system calendar

### Analytics to Track
- Which view is used more (week vs month)
- How often users navigate forward vs backward
- Which time groupings have most interactions
- Task completion rate by view type

# Ago - Recent vs Upcoming Quick Reference

## View Comparison at a Glance

| Aspect | Recent View | Upcoming View |
|--------|-------------|---------------|
| **Purpose** | What I've done (activity feed) | What needs attention (action list) |
| **Hero Info** | Relative time + date | Status badge (time remaining) |
| **Groupings** | None (chronological) | Yes (Overdue, This Week, Next Month, Later) |
| **Sorting** | Most recent first | By urgency, then due date |
| **Filter** | All completed tasks | Only tasks with due dates |
| **Bottom Row** | Category + Interval | Category + Interval + Last completion |

---

## Card Layout Side-by-Side

### Recent View Card
```
┌──────────────────────────────────────────┐
│ Walk outside              2 days ago     │
│                           Jan 11         │
│ FITNESS                   Every 7 days   │
└──────────────────────────────────────────┘
```

### Upcoming View Card
```
┌──────────────────────────────────────────┐
│ Wash car                  [1 day left]   │
│ CAR          Every 3 weeks · Last: Dec 23│
└──────────────────────────────────────────┘
```

---

## Color Values Quick Reference

### Card Container
| Element | Dark Mode | Light Mode |
|---------|-----------|------------|
| Background | #1a1a1a | #ffffff |
| Border | #2a2a2a | #e5e5ea |

### Text
| Element | Dark Mode | Light Mode |
|---------|-----------|------------|
| Title | #ffffff | #000000 |
| Hero (Recent) | #ffffff | #000000 |
| Date | #666666 | #8e8e93 |
| Interval | #666666 | #8e8e93 |
| Last completion | #555555 | #aeaeb2 |
| Separator | #444444 | #c7c7cc |

### Categories
| Category | Dark Mode | Light Mode |
|----------|-----------|------------|
| Home | #5E8FD8 | #4A7DC8 |
| Fitness | #FF6B9D | #E5538D |
| Personal | #A78BFA | #9270E8 |
| Car | #F59E0B | #D68A0B |

### Status Badges (Upcoming Only)
| Status | Dark BG | Dark Text | Light BG | Light Text |
|--------|---------|-----------|----------|------------|
| Overdue | rgba(255,59,48,0.15) | #ff3b30 | rgba(255,59,48,0.1) | #ff3b30 |
| Soon | rgba(255,204,0,0.15) | #ffcc00 | rgba(255,204,0,0.15) | #d4a000 |
| Upcoming | rgba(52,199,89,0.15) | #34c759 | rgba(52,199,89,0.12) | #28a745 |
| Later | rgba(99,99,102,0.15) | #999999 | rgba(142,142,147,0.12) | #636366 |

---

## Typography Quick Reference

| Element | Size | Weight | Other |
|---------|------|--------|-------|
| Task title | 20px | 600 | - |
| Hero (Recent) | 15px | 600 | - |
| Date | 13px | 400 | margin-top: 2px |
| Status badge | 15px | 600 | padding: 6px 12px |
| Category | 13px | 600 | uppercase, letter-spacing: 0.5px |
| Interval | 15px | 400 | - |
| Group header | 22px | 600 | - |
| Task count | 15px | 400 | margin-left: 8px |

---

## Spacing Quick Reference

| Element | Value |
|---------|-------|
| Card padding (vertical) | 16px |
| Card padding (horizontal) | 20px |
| Card border radius | 16px |
| Card margin bottom | 12px |
| Header to meta row | 8px |
| Meta row gap | 16px |
| Hero date margin top | 2px |
| Status badge padding | 6px 12px |
| Status badge border radius | 8px |
| Group header margin top | 32px (0 for first) |
| Group header margin bottom | 16px |

---

## Status Badge Thresholds

| Status | Condition |
|--------|-----------|
| **Overdue** | Due date has passed |
| **Soon** | Due within ≤7 days |
| **Upcoming** | Due in 8-30 days |
| **Later** | Due in >30 days |

---

## Relative Time Examples

| Range | Display |
|-------|---------|
| Same day | "Today" |
| 1 day ago | "Yesterday" |
| 2-6 days | "2 days ago", "5 days ago" |
| 7-13 days | "1 week ago" |
| 14-20 days | "2 weeks ago" |
| 21-27 days | "3 weeks ago" |
| 1-11 months | "2 months ago", "6 months ago" |
| 12+ months | "1 year ago", "2 years ago" |

**Rule:** Use approximate, friendly language. Never say "8 days ago" - say "1 week ago" instead.

---

## Implementation Priorities

### Phase 1: Core Structure
1. Segmented control component
2. View switching logic
3. State persistence

### Phase 2: Card Components
1. Recent card layout
2. Upcoming card layout
3. Relative time utility
4. Status badge component

### Phase 3: Data & Grouping
1. Recent view data fetching/sorting
2. Upcoming view data fetching/filtering
3. Group header rendering
4. Task counting per group

### Phase 4: Polish
1. Smooth transitions
2. Dark/light mode testing
3. Edge cases
4. Accessibility

---

## Key Rules

✓ **DO:**
- Show relative time in Recent (2 days ago)
- Show status badge in Upcoming (1 day left)
- Use approximate time units (1 week ago, not 8 days ago)
- Remove tilde (~) from intervals
- Group Upcoming tasks by urgency
- Keep Recent view chronological (no groups)

✗ **DON'T:**
- Show due dates in Recent view
- Use exact days for weeks (8 days ago ❌)
- Add tildes to intervals (Every ~30 days ❌)
- Group Recent view tasks
- Show "Recent" toggle in Calendar view
- Use same card structure for both views

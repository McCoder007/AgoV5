# Ago App Standards

This document tracks design and implementation standards for the Ago app to ensure consistency across the codebase.

## Time Formatting Standards

### Unit Transition Thresholds

When displaying time differences (for both "ago" and "left" contexts), use the following consistent thresholds:

- **0-13 days**: Display as days
  - Examples: "5 days ago", "13 days left"
  - At exactly 14 days, switch to weeks

- **14-59 days**: Display as weeks
  - Examples: "2 weeks ago", "8 weeks left"
  - At exactly 60 days, switch to months

- **60-364 days**: Display as months
  - Examples: "2 months ago", "11 months left"
  - At exactly 365 days, switch to years

- **365+ days**: Display as years (no remaining days shown)
  - Examples: "1 year ago", "7 years left"
  - Do not show remaining days (e.g., not "7 years 123 days")

### Special Cases

- **0 days**: 
  - "ago" context: "Today"
  - "left" context: "Due today"
  
- **1 day**:
  - "ago" context: "Yesterday" (for past) or "1 day ago"
  - "left" context: "1 day left"

- **Overdue items**: Use the same thresholds as above, but with "overdue" suffix
  - Examples: "2 weeks overdue", "3 months overdue", "1 year overdue"
  - Do not always show as days (e.g., "367d overdue" should be "1 year overdue")

### Implementation

All time formatting should use the unified functions in `src/lib/dateUtils.ts`:
- `formatTimeAgo(days)` - For "X ago" displays
- `formatTimeLeft(days)` - For "X left" displays (handles overdue automatically)

These functions internally use `formatTimeUnit()` which implements the thresholds above.

### Context-Specific Text

While the unit thresholds are consistent, the suffix text differs by context:
- **Recent view**: Uses "ago" suffix (e.g., "2 weeks ago")
- **Upcoming view badges**: Uses "left" suffix (e.g., "2 weeks left")
- **Overdue badges**: Uses "overdue" suffix (e.g., "2 weeks overdue")

This is intentional and acceptable - only the unit selection (days/weeks/months/years) needs to be consistent.

---

*Last updated: [Date will be updated when standards are modified]*

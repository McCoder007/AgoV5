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

## Color System Standards

The app uses a simple 3-color system for indicating item urgency status. **No gray colors** are used for status indication.

### Color Meanings

1. **Red = Overdue (or due now)**
   - Use Red when the task is past its due date (daysUntil < 0)
   - Optionally: treat due today (daysUntil === 0) as Red for stronger urgency

2. **Yellow = "Plan soon" (within planning window)**
   - Use Yellow when the task is not overdue, but it is close enough that a reasonable person should start planning or scheduling
   - The size of this window depends on the recurrence interval P (in days):
     - If P ≤ 14 days (daily/weekly): Yellow when due in ≤ 2 days
     - If P = 15 to 60 days (biweekly/monthly): Yellow when due in ≤ 7 days
     - If P = 61 to 180 days (quarterly-ish): Yellow when due in ≤ 14 days
     - If P = 181 to 540 days (semiannual/annual-ish): Yellow when due in ≤ 30 days
     - If P = 547 to 1825 days (1.5 to 5 years): Yellow when due in ≤ 90 days
     - If P > 1825 days (>5 years): Yellow when due in ≤ 180 days (6 months)

   This keeps "oil change in 3 months" sensible, while "roof in 20 years" stays Green until it is actually within a meaningful planning window.

3. **Green = Everything else**
   - Use Green for any recurring item that is:
     - not overdue, and
     - not yet inside its cadence-appropriate yellow window

4. **Neutral = Non-recurring items**
   - Use Neutral for items without a reminder/recurrence schedule
   - This is not gray, but a neutral appearance that doesn't indicate urgency

### Implementation

All color determination should use the unified function in `src/lib/dateUtils.ts`:
- `getItemColor(daysUntil: number, intervalDays: number): ItemColor` - Returns 'red' | 'yellow' | 'green' | 'neutral'

The interval P is calculated using `intervalToDays(reminder.interval, reminder.intervalUnit)`.

### CSS Classes

The following CSS classes are available for styling:
- Status pills: `.status-red`, `.status-yellow`, `.status-green`, `.status-neutral`
- Card backgrounds: `.card-bg-red`, `.card-bg-yellow`, `.card-bg-green`, `.card-bg-neutral`
- Due date urgency: `data-urgency="red"`, `data-urgency="yellow"`, `data-urgency="green"`

All classes have light and dark mode variants.

### Category color palette

Category colors use a **single-hex-per-swatch** system. There is no dark/light variant mapping; the stored value is the hex shown in the picker.

- **Palette:** 14 colors defined in `DEFAULT_CATEGORY_COLORS` in `src/lib/types.ts` (Red, Rose, Orange, Amber, Lime, Emerald, Teal, Cyan, Sky, Indigo, Purple, Fuchsia, Pink, Slate). They are chosen for visibility on both black and white (HSL lightness ~45–60%, high saturation, ~25° hue spacing).
- **Rendering:** Category labels and icons use the stored hex as the color; background uses a tint (hex + opacity, e.g. `26` for dark, `20` for light). Semantic fallback for unmapped category names uses the same 14-hex palette via `SEMANTIC_COLORS` in `src/shared/utils/colorUtils/constants.ts`.
- **Picker:** The color picker displays and stores the hex directly; no variant lookup. Empty `category.color` means “use semantic color by name.”

---

*Last updated: [Date will be updated when standards are modified]*

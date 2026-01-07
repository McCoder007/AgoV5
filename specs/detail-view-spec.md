# Detail View - Top Sections Specification

## Overview
This specification covers the top two sections of the item detail view: (1) the main item header with circular progress indicator, and (2) the reminder interval card.

---

## Section 1: Main Item Header

### Layout Structure
```
[Circle Indicator] [Title & Badge Section]
     120px              flex: 1
```

**Container**
- Display: `flex`
- Align items: `center`
- Gap: `16px`
- Margin bottom: `32px`

---

### Circle Progress Indicator

**Dimensions**
- Width: `120px`
- Height: `120px`
- Border radius: `50%` (full circle)

**SVG Progress Ring**
- SVG viewBox: `0 0 120 120`
- Circle radius: `50` (in SVG units)
- Circle center: `cx="60" cy="60"`
- Transform: `rotate(-90deg)` (starts at top)

**Background Circle**
- Fill: `none`
- Stroke: `#f0f0f0` (light gray)
- Stroke width: `12`

**Progress Circle**
- Fill: `none`
- Stroke: `#FF9500` (orange)
- Stroke width: `12`
- Stroke linecap: `round`
- Stroke dasharray: `314.16` (circumference: 2πr where r=50)
- Stroke dashoffset: Calculate based on progress percentage
  - Formula: `314.16 - (314.16 * progress / 100)`
  - Example: 90% progress = 31.416 offset

**Center Content (Absolute Positioned)**
- Position: `absolute`
- Top: `50%`, Left: `50%`
- Transform: `translate(-50%, -50%)`
- Text align: `center`
- Background: `white`

**Number**
- Font size: `48px`
- Font weight: `700` (bold)
- Color: `#000` (black)
- Line height: `1`

**Label ("days")**
- Font size: `15px`
- Color: `#999` (medium gray)
- Margin top: `4px`

---

### Title & Badge Section

**Container**
- Flex: `1`
- Display: `flex`
- Flex direction: `column`
- Gap: `8px`

**Item Title ("Change oil")**
- Font size: `32px`
- Font weight: `700` (bold)
- Color: `#000` (black)
- Line height: `1.2`
- Margin bottom: `8px`

**Category Badge**
- Display: `inline-block`
- Padding: `6px 14px`
- Border radius: `6px`
- Font size: `13px`
- Font weight: `600` (semibold)
- Text transform: `uppercase`
- Letter spacing: `0.3px`

**Category Colors** (per category)
- CAR: Background `#FFE5F1`, Text `#E91E63`
- HOME: Background `#E3F2FD`, Text `#1976D2`
- PEOPLE: Background `#F3E5F5`, Text `#7B1FA2`
- FITNESS: Background `#E8F5E9`, Text `#388E3C`
- HEALTH: Background `#FFF3E0`, Text `#F57C00`
- PETS: Background `#FBE9E7`, Text `#D84315`
- OTHER: Background `#F5F5F5`, Text `#616161`

---

## Section 2: Reminder Interval Card

### Card Container

**Styling**
- Background: `#f8f8f8` (light gray)
- Border radius: `12px`
- Padding: `20px`
- Margin bottom: `20px`

---

### Header Row

**Layout**
- Display: `flex`
- Justify content: `space-between`
- Align items: `center`
- Margin bottom: `12px`

**Title ("REMINDER INTERVAL")**
- Font size: `11px`
- Font weight: `600` (semibold)
- Text transform: `uppercase`
- Letter spacing: `0.5px`
- Color: `#666` (medium gray)

**Edit Button**
- Color: `#007AFF` (iOS blue)
- Font size: `15px`
- Font weight: `500` (medium)
- Background: `none`
- Border: `none`
- Padding: `4px 8px`
- Margin: `-4px -8px` (to expand hit area)
- Cursor: `pointer`

**Edit Button States**
- Default: `#007AFF`
- Hover: Slight opacity change (0.8)
- Active/Pressed: `#0051D5` (darker blue)

---

### Interval Value

**Styling**
- Font size: `22px`
- Font weight: `600` (semibold)
- Color: `#000` (black)
- Margin bottom: `8px`

**Content Format**
- "Every [X] days"
- "Every [X] weeks"
- "Every [X] months"
- "Every [X] years"

---

### Status Line

**Styling**
- Font size: `15px`
- Color: `#FF9500` (orange)
- Display: `block`

**Content Format**
- "Due soon · [X] days left"
- "[X] days left"
- "Overdue by [X] days"
- Uses middot (·) as separator

**Status Color Logic**
- Green (`#34C759`): More than 7 days left
- Orange (`#FF9500`): 1-7 days left
- Red (`#FF3B30`): Overdue

---

## Typography

**Font Family**
- Primary: `Inter`
- Fallback: `-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif`

---

## Spacing System

**Gaps**
- XS: `4px`
- S: `8px`
- M: `12px`
- L: `16px`
- XL: `20px`
- 2XL: `24px`
- 3XL: `32px`

**Border Radius**
- Small: `6px` (badges)
- Medium: `8px` (small cards)
- Large: `12px` (main cards)
- XL: `16px` (containers)
- Full: `50%` (circles)

---

## Color Palette

**Primary Colors**
- Blue: `#007AFF` (interactive elements)
- Orange: `#FF9500` (warnings, progress)
- Green: `#34C759` (success)
- Red: `#FF3B30` (errors, overdue)

**Neutral Colors**
- Black: `#000`
- Dark Gray: `#666`
- Medium Gray: `#999`
- Light Gray: `#f0f0f0`
- Very Light Gray: `#f8f8f8`
- White: `#fff`

---

## Responsive Behavior

**Container Width**
- Fixed phone frame: `390px`
- Padding: `20px` on all sides
- Content area: `350px` (390 - 40)

**Circle Indicator**
- Always maintains `120px` fixed size
- Never scales down on smaller screens

**Title Text**
- Max width: Respects container
- Word wrap: `break-word`
- Overflow: Hidden with ellipsis if needed

---

## Accessibility

**Interactive Elements**
- Minimum touch target: `44px × 44px`
- Edit button has expanded padding for easier tapping

**Color Contrast**
- Text on light gray background meets WCAG AA standards
- Category badges maintain 4.5:1 minimum contrast ratio

**Semantic HTML**
- Use proper heading tags (`<h1>` for item title)
- Use `<button>` elements for interactive items
- Use `aria-label` for icon-only buttons

---

## Animation & Transitions

**Progress Circle**
- Property: `stroke-dashoffset`
- Duration: `0.3s`
- Easing: `ease`

**Button States**
- Duration: `0.15s`
- Easing: `ease`

---

## Implementation Notes

1. The circle progress uses SVG for crisp rendering at any size
2. The white center is achieved with a white background on the circle container, not as part of the SVG
3. Progress calculation: `(days_since_last / interval_days) * 100`
4. Status text dynamically changes based on days remaining
5. Category badge color is determined by the item's category field
6. The "Edit" button should open a modal/sheet for editing the interval
7. The entire card could be tappable to show interval details (optional)

---

## Example Data States

**Just Completed (0 days)**
- Circle: No progress (empty ring)
- Status: "Just done!" in green

**Midway (15 of 30 days)**
- Circle: 50% progress
- Status: "15 days left" in green

**Due Soon (3 of 30 days)**
- Circle: 90% progress
- Status: "Due soon · 3 days left" in orange

**Overdue (5 days past due)**
- Circle: 100% progress (full ring)
- Status: "Overdue by 5 days" in red

**No Interval Set**
- Hide the entire "Reminder Interval" card
- Only show if interval is configured

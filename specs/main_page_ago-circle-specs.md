# AGO - Circle Display Specifications
## Option B: Stacked Year Format

---

## CIRCLE CONTAINER
- **Size:** 80px × 80px
- **Position:** relative
- **Flex-shrink:** 0 (prevent shrinking)

---

## SVG CIRCLE STRUCTURE

### Base Ring (Always Present)
```
<circle 
  cx="40" 
  cy="40" 
  r="35" 
  fill="white" 
  stroke="#e5e5e5" 
  stroke-width="8"
/>
```

### Progress Ring (Only when interval exists)
```
<circle 
  cx="40" 
  cy="40" 
  r="35" 
  fill="none" 
  stroke="[CATEGORY_COLOR]" 
  stroke-width="8"
  stroke-dasharray="219.91"
  stroke-dashoffset="[CALCULATED]"
  stroke-linecap="round"
  transform="rotate(-90 40 40)"
/>
```

**Category Colors:**
- FITNESS: `#10b981` (green)
- CAR: `#ea580c` (orange)
- PEOPLE: `#2563EB` (blue)
- HOME: `#059669` (green)
- Overdue: `#ef4444` (red)

**Progress Calculation:**
```javascript
const circumference = 2 * Math.PI * 35; // 219.91
const progressPercent = (daysSince / targetInterval);
const dashOffset = circumference * (1 - progressPercent);
```

---

## TEXT CONTENT WRAPPER
- **Position:** absolute
- **Top:** 0
- **Left:** 0
- **Width:** 100%
- **Height:** 100%
- **Display:** flex
- **Flex-direction:** column
- **Align-items:** center
- **Justify-content:** center
- **Z-index:** 2

---

## DISPLAY LOGIC

### FOR DAYS < 365 (Regular Format)

**Number Display:**
- **Font-size:** 32px
- **Font-weight:** 700
- **Color:** #1a1a1a
- **Line-height:** 1
- **Content:** `[NUMBER]`

**Label Display:**
- **Font-size:** 12px
- **Color:** #999
- **Margin-top:** 3px
- **Content:** "days"

**Example HTML:**
```html
<div class="circle-content">
  <div class="time-days">7</div>
  <div class="time-label">days</div>
</div>
```

---

### FOR DAYS ≥ 365 (Year Format - OPTION B)

**Years Display:**
- **Font-size:** 30px
- **Font-weight:** 700
- **Color:** #1a1a1a
- **Letter-spacing:** -0.5px
- **Line-height:** 1
- **Content:** `[YEARS]y`

**Days Display:**
- **Font-size:** 16px
- **Font-weight:** 600
- **Color:** #666
- **Margin-top:** 3px
- **Content:** `[REMAINING_DAYS]d`

**Calculation:**
```javascript
const years = Math.floor(days / 365);
const remainingDays = days % 365;
// Display: "3y" / "142d"
```

**Example HTML:**
```html
<div class="circle-content">
  <div class="time-years-stacked">
    <div class="years-main">1y</div>
    <div class="days-sub">24d</div>
  </div>
</div>
```

---

## CSS CLASSES

```css
.circle {
  width: 80px;
  height: 80px;
  position: relative;
  flex-shrink: 0;
}

.circle-content {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 2;
}

/* Regular days (< 365) */
.time-days {
  font-size: 32px;
  font-weight: 700;
  color: #1a1a1a;
  line-height: 1;
}

.time-label {
  font-size: 12px;
  color: #999;
  margin-top: 3px;
}

/* Year format (≥ 365) */
.time-years-stacked {
  text-align: center;
  line-height: 1;
}

.years-main {
  font-size: 30px;
  font-weight: 700;
  color: #1a1a1a;
  letter-spacing: -0.5px;
}

.days-sub {
  font-size: 16px;
  font-weight: 600;
  color: #666;
  margin-top: 3px;
}
```

---

## CARD CONTEXT

**Card Styling:**
- **Background:** white
- **Border:** 1px solid #e5e5e5
- **Border-radius:** 16px
- **Padding:** 20px
- **Margin-bottom:** 12px
- **Display:** flex
- **Align-items:** center
- **Gap:** 20px
- **Box-shadow:** 0 1px 3px rgba(0,0,0,0.04)

**Task Name:**
- **Font-size:** 18px
- **Font-weight:** 600
- **Color:** #1a1a1a
- **Margin-bottom:** 8px

**Meta Primary (Badge + Due Date):**
- **Display:** flex
- **Align-items:** center
- **Gap:** 12px
- **Margin-bottom:** 6px

**Meta Secondary (Interval):**
- **Font-size:** 14px
- **Color:** #999

---

## IMPLEMENTATION NOTES

1. **Display threshold:** Switch from "X days" to "Xy Xd" format at 365 days
2. **Progress ring:** Only render when `targetInterval` exists (not null/undefined)
3. **Progress calculation:** Should handle values > 100% (overdue) by capping dashOffset at 0
4. **Zero days:** If `remainingDays === 0`, could display as "2y" instead of "2y 0d" (design choice)
5. **Centering:** Use flexbox (not absolute positioning) to ensure proper vertical/horizontal alignment

---

## EXAMPLE COMPONENT STRUCTURE

```jsx
<div className="card">
  <div className="circle">
    <svg width="80" height="80">
      {/* Base gray ring */}
      <circle 
        cx="40" 
        cy="40" 
        r="35" 
        fill="white" 
        stroke="#e5e5e5" 
        strokeWidth="8"
      />
      
      {/* Progress ring (conditional) */}
      {targetInterval && (
        <circle 
          cx="40" 
          cy="40" 
          r="35" 
          fill="none" 
          stroke={categoryColor} 
          strokeWidth="8"
          strokeDasharray="219.91"
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          transform="rotate(-90 40 40)"
        />
      )}
    </svg>
    
    <div className="circle-content">
      {days < 365 ? (
        <>
          <div className="time-days">{days}</div>
          <div className="time-label">days</div>
        </>
      ) : (
        <div className="time-years-stacked">
          <div className="years-main">{Math.floor(days / 365)}y</div>
          <div className="days-sub">{days % 365}d</div>
        </div>
      )}
    </div>
  </div>
  
  <div className="content">
    <div className="task-name">{taskName}</div>
    <div className="meta-primary">
      <span className="badge">{category}</span>
      {dueDate && <span className="due-date">{dueDate}</span>}
    </div>
    <div className="meta-secondary">{intervalText}</div>
  </div>
</div>
```

---

## MEASUREMENTS SUMMARY

| Element | Size | Weight | Color | Spacing |
|---------|------|--------|-------|---------|
| Circle diameter | 80px | - | - | - |
| SVG ring radius | 35px | - | - | - |
| SVG stroke width | 8px | - | #e5e5e5 / color | - |
| Days < 365: number | 32px | 700 | #1a1a1a | - |
| Days < 365: label | 12px | 400 | #999 | 3px top |
| Years: number | 30px | 700 | #1a1a1a | -0.5px letter |
| Years: days | 16px | 600 | #666 | 3px top |

---

## TESTING SCENARIOS

- [ ] 3 days (single digit)
- [ ] 27 days (double digit)
- [ ] 284 days (triple digit, under 1 year)
- [ ] 365 days (exactly 1 year = "1y 0d")
- [ ] 389 days (1 year + 24 days = "1y 24d")
- [ ] 730 days (exactly 2 years = "2y 0d")
- [ ] 1247 days (3 years + 142 days = "3y 142d")
- [ ] With interval (progress ring visible)
- [ ] Without interval (gray ring only)

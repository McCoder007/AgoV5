# Smart Contextual Menu - Implementation Spec
## (List View Only - Calendar View Placeholder)

---

## Overview

Replace the current two-button toolbar (filter + sort) with a single Smart Menu button that opens a tabbed bottom sheet. The menu consolidates all view, filter, and sort options in one organized interface. Calendar view will appear as a selectable option but remain non-functional until future implementation.

**Changes:**
- ✅ Toolbar: Replace filter + sort buttons with single menu button
- ✅ Bottom sheet with tabs: View | Filter | Sort
- ✅ Full light + dark mode support
- ❌ No changes to task cards
- ❌ No changes to search bar
- ❌ Calendar view not implemented (just shown as disabled option)

---

## Toolbar Changes

### Current State
```
+----------------------------------------------------------+
| [Search........................] [Filter] [Sort]         |
+----------------------------------------------------------+
```

### New State
```
+----------------------------------------------------------+
| [Search........................] [Menu]                  |
+----------------------------------------------------------+
```

### Smart Menu Button

**Dark Mode:**
```css
.smart-menu-button {
  width: 44px;
  height: 44px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s ease;
  border: none;
  position: relative;
}

.smart-menu-button:hover {
  background: rgba(255, 255, 255, 0.15);
}

.smart-menu-button:active {
  background: rgba(255, 255, 255, 0.2);
}
```

**Light Mode:**
```css
.smart-menu-button {
  background: rgba(0, 0, 0, 0.05);
}

.smart-menu-button:hover {
  background: rgba(0, 0, 0, 0.08);
}

.smart-menu-button:active {
  background: rgba(0, 0, 0, 0.12);
}
```

**Button Icon:**

Option 1 - Unicode (Recommended):
```jsx
<button className="smart-menu-button">
  <span style={{ fontSize: '20px', fontWeight: 600 }}>≡</span>
</button>
```

Option 2 - SVG Icon:
```jsx
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
</svg>
```

Option 3 - Three Horizontal Dots (Alternative):
```jsx
<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
  <circle cx="10" cy="4" r="1.5" fill="currentColor"/>
  <circle cx="10" cy="10" r="1.5" fill="currentColor"/>
  <circle cx="10" cy="16" r="1.5" fill="currentColor"/>
</svg>
```

**Icon Color:**
- Dark mode: `rgba(255, 255, 255, 0.8)`
- Light mode: `rgba(0, 0, 0, 0.7)`

**Active Filter Indicator (Blue Dot):**
```css
.smart-menu-button.has-filters::after {
  content: '';
  position: absolute;
  top: 8px;
  right: 8px;
  width: 8px;
  height: 8px;
  background: #007AFF;
  border-radius: 50%;
  border: 2px solid var(--background-color);
}

/* Dark mode */
:root[data-theme="dark"] .smart-menu-button.has-filters::after {
  border-color: #000000;
}

/* Light mode */
:root[data-theme="light"] .smart-menu-button.has-filters::after {
  border-color: #f5f5f5;
}
```

**When to Show Blue Dot:**
- Category filter is active (not "All")
- Status filter is active (not "All") - if status filter implemented
- Sort is NOT default (Most Recent)

---

## Bottom Sheet Component

### Structure
```
┌─────────────────────────────────┐
│         [Sheet Handle]          │
│                                 │
│  [ View | Filter | Sort ]       │ ← Tabs
│                                 │
│  ┌───────────────────────────┐ │
│  │                           │ │
│  │     Tab Content           │ │
│  │                           │ │
│  └───────────────────────────┘ │
└─────────────────────────────────┘
```

### Bottom Sheet Container

**Dark Mode:**
```css
.smart-menu-sheet {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #1c1c1e;
  border-radius: 20px 20px 0 0;
  padding: 20px 20px 32px 20px; /* Extra bottom padding for safe area */
  max-height: 80vh;
  overflow-y: auto;
  transform: translateY(100%);
  transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1000;
  box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.5);
}

.smart-menu-sheet.open {
  transform: translateY(0);
}
```

**Light Mode:**
```css
.smart-menu-sheet {
  background: #ffffff;
  box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.15);
}
```

### Sheet Handle

**Dark Mode:**
```css
.sheet-handle {
  width: 36px;
  height: 5px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
  margin: 0 auto 20px;
}
```

**Light Mode:**
```css
.sheet-handle {
  background: rgba(0, 0, 0, 0.2);
}
```

### Sheet Backdrop

**Dark Mode:**
```css
.sheet-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
  z-index: 999;
}

.sheet-backdrop.visible {
  opacity: 1;
  pointer-events: all;
}
```

**Light Mode:**
```css
.sheet-backdrop {
  background: rgba(0, 0, 0, 0.3);
}
```

---

## Tab Bar

### Design

**Dark Mode:**
```css
.menu-tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 24px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  padding: 4px;
}

.menu-tab {
  flex: 1;
  padding: 10px;
  text-align: center;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
  background: transparent;
}

.menu-tab:hover:not(.active) {
  color: rgba(255, 255, 255, 0.8);
}

.menu-tab.active {
  background: rgba(255, 255, 255, 0.15);
  color: #ffffff;
}
```

**Light Mode:**
```css
.menu-tabs {
  background: rgba(0, 0, 0, 0.06);
}

.menu-tab {
  color: rgba(0, 0, 0, 0.5);
}

.menu-tab:hover:not(.active) {
  color: rgba(0, 0, 0, 0.7);
}

.menu-tab.active {
  background: rgba(0, 0, 0, 0.08);
  color: #000000;
}
```

**Tab Labels:**
- View
- Filter
- Sort

---

## Tab 1: View

### Section Title

**Dark Mode:**
```css
.sheet-section-title {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 12px;
  font-weight: 600;
}
```

**Light Mode:**
```css
.sheet-section-title {
  color: rgba(0, 0, 0, 0.5);
}
```

### View Type Options

**Layout:**
```css
.view-type-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.view-type-option {
  background: rgba(255, 255, 255, 0.08);
  border: 2px solid transparent;
  border-radius: 12px;
  padding: 20px 16px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
```

**Dark Mode States:**
```css
/* Default */
.view-type-option {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.view-type-option:hover:not(.selected):not(.disabled) {
  background: rgba(255, 255, 255, 0.12);
}

/* Selected */
.view-type-option.selected {
  background: rgba(0, 122, 255, 0.2);
  border-color: #007AFF;
  color: #007AFF;
}

/* Disabled (Calendar - not implemented yet) */
.view-type-option.disabled {
  background: rgba(255, 255, 255, 0.03);
  color: rgba(255, 255, 255, 0.3);
  cursor: not-allowed;
}
```

**Light Mode States:**
```css
/* Default */
.view-type-option {
  background: rgba(0, 0, 0, 0.04);
  color: #000000;
}

.view-type-option:hover:not(.selected):not(.disabled) {
  background: rgba(0, 0, 0, 0.06);
}

/* Selected */
.view-type-option.selected {
  background: rgba(0, 122, 255, 0.12);
  border-color: #007AFF;
  color: #007AFF;
}

/* Disabled */
.view-type-option.disabled {
  background: rgba(0, 0, 0, 0.02);
  color: rgba(0, 0, 0, 0.25);
  cursor: not-allowed;
}
```

### View Option Content

**List Option:**
```jsx
<button className="view-type-option selected">
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <rect x="4" y="5" width="16" height="2" rx="1" fill="currentColor"/>
    <rect x="4" y="11" width="16" height="2" rx="1" fill="currentColor"/>
    <rect x="4" y="17" width="16" height="2" rx="1" fill="currentColor"/>
  </svg>
  <span style={{ fontSize: '15px', fontWeight: 500 }}>List</span>
</button>
```

**Calendar Option (Disabled):**
```jsx
<button className="view-type-option disabled">
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="2" fill="none"/>
    <line x1="4" y1="9" x2="20" y2="9" stroke="currentColor" strokeWidth="2"/>
    <line x1="9" y1="4" x2="9" y2="9" stroke="currentColor" strokeWidth="2"/>
    <line x1="15" y1="4" x2="15" y2="9" stroke="currentColor" strokeWidth="2"/>
  </svg>
  <span style={{ fontSize: '15px', fontWeight: 500 }}>Calendar</span>
  <span style={{ fontSize: '11px', opacity: 0.6 }}>Coming soon</span>
</button>
```

**Alternative Icon Approach (Line Icons):**

List icon (lines):
```jsx
<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
  <line x1="6" y1="7" x2="18" y2="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  <line x1="6" y1="12" x2="18" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  <line x1="6" y1="17" x2="18" y2="17" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
</svg>
```

Calendar icon (grid):
```jsx
<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
  <rect x="5" y="6" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="2"/>
  <line x1="9" y1="4" x2="9" y2="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  <line x1="15" y1="4" x2="15" y2="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  <line x1="5" y1="10" x2="19" y2="10" stroke="currentColor" strokeWidth="2"/>
</svg>
```

---

## Tab 2: Filter

### Category Filter Grid

**Layout:**
```css
.category-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.category-option {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 12px 8px;
  text-align: center;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 2px solid transparent;
}
```

**Dark Mode States:**
```css
/* Default */
.category-option {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.category-option:hover:not(.selected) {
  background: rgba(255, 255, 255, 0.12);
}

/* Selected - with category color */
.category-option.selected {
  background: var(--category-bg-alpha);
  color: var(--category-color);
  border-color: var(--category-color);
}

/* Example for Home category */
.category-option.selected[data-category="home"] {
  background: rgba(6, 182, 212, 0.2);
  color: #06b6d4;
  border-color: rgba(6, 182, 212, 0.3);
}
```

**Light Mode States:**
```css
/* Default */
.category-option {
  background: rgba(0, 0, 0, 0.04);
  color: #000000;
}

.category-option:hover:not(.selected) {
  background: rgba(0, 0, 0, 0.06);
}

/* Selected - category colors are slightly darker in light mode */
.category-option.selected[data-category="home"] {
  background: rgba(6, 182, 212, 0.15);
  color: #0891b2; /* Slightly darker cyan for light mode */
  border-color: rgba(6, 182, 212, 0.4);
}
```

### Category Color Reference

Update alpha values for light mode visibility:

```javascript
const categoryColors = {
  home: {
    main: '#06b6d4',
    lightModeDarker: '#0891b2',
    darkModeAlpha: 'rgba(6, 182, 212, 0.2)',
    lightModeAlpha: 'rgba(6, 182, 212, 0.15)'
  },
  car: {
    main: '#10b981',
    lightModeDarker: '#059669',
    darkModeAlpha: 'rgba(16, 185, 129, 0.2)',
    lightModeAlpha: 'rgba(16, 185, 129, 0.15)'
  },
  health: {
    main: '#f59e0b',
    lightModeDarker: '#d97706',
    darkModeAlpha: 'rgba(245, 158, 11, 0.2)',
    lightModeAlpha: 'rgba(245, 158, 11, 0.15)'
  },
  personal: {
    main: '#8b5cf6',
    lightModeDarker: '#7c3aed',
    darkModeAlpha: 'rgba(139, 92, 246, 0.2)',
    lightModeAlpha: 'rgba(139, 92, 246, 0.15)'
  },
  // ... rest of categories
}
```

### Categories to Display

Standard categories (in order):
1. All (default selected)
2. Personal
3. Home
4. Health
5. Car
6. Finance
7. Fitness
8. People
9. Pets
10. + any user-created categories

**All Category (Special Styling):**
```css
.category-option[data-category="all"].selected {
  background: rgba(0, 122, 255, 0.2);
  color: #007AFF;
  border-color: rgba(0, 122, 255, 0.3);
}

/* Light mode */
:root[data-theme="light"] .category-option[data-category="all"].selected {
  background: rgba(0, 122, 255, 0.12);
  color: #007AFF;
  border-color: rgba(0, 122, 255, 0.4);
}
```

---

## Tab 3: Sort

### Sort Options List

**Layout:**
```css
.sort-options-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sort-option {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 2px solid transparent;
}
```

**Dark Mode States:**
```css
/* Default */
.sort-option {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.sort-option:hover:not(.selected) {
  background: rgba(255, 255, 255, 0.12);
}

/* Selected */
.sort-option.selected {
  background: rgba(0, 122, 255, 0.15);
  border-color: rgba(0, 122, 255, 0.3);
  color: #007AFF;
}

.sort-option .checkmark {
  opacity: 0;
  transition: opacity 0.2s;
  font-size: 18px;
  font-weight: 600;
}

.sort-option.selected .checkmark {
  opacity: 1;
  color: #007AFF;
}
```

**Light Mode States:**
```css
.sort-option {
  background: rgba(0, 0, 0, 0.04);
  color: #000000;
}

.sort-option:hover:not(.selected) {
  background: rgba(0, 0, 0, 0.06);
}

.sort-option.selected {
  background: rgba(0, 122, 255, 0.1);
  border-color: rgba(0, 122, 255, 0.4);
  color: #007AFF;
}
```

### Sort Options

```jsx
<div className="sort-options-list">
  <button className="sort-option selected">
    <span>Most Recent</span>
    <span className="checkmark">✓</span>
  </button>
  <button className="sort-option">
    <span>Least Recent</span>
    <span className="checkmark">✓</span>
  </button>
  <button className="sort-option">
    <span>Alphabetical</span>
    <span className="checkmark">✓</span>
  </button>
  <button className="sort-option">
    <span>Never Done</span>
    <span className="checkmark">✓</span>
  </button>
</div>
```

---

## State Management

### Filter State Object
```javascript
const filterState = {
  activeTab: 'view', // 'view' | 'filter' | 'sort'
  viewType: 'list', // 'list' only (calendar not implemented)
  category: 'all', // 'all' | category id
  sortBy: 'most-recent' // 'most-recent' | 'least-recent' | 'alphabetical' | 'never-done'
}
```

### LocalStorage Keys
```javascript
localStorage.setItem('ago-menu-active-tab', 'filter');
localStorage.setItem('ago-view-type', 'list');
localStorage.setItem('ago-active-category', 'home');
localStorage.setItem('ago-sort-by', 'alphabetical');
```

### When to Show Blue Dot
```javascript
function hasActiveFilters() {
  return (
    filterState.category !== 'all' ||
    filterState.sortBy !== 'most-recent'
  );
}
```

### App Title Updates

**When category filter is active:**

Dark Mode:
```jsx
// Default
<h1 className="app-title">Ago</h1>

// Filtered
<h1 className="app-title">
  Ago <span style={{ color: 'rgba(255,255,255,0.5)' }}>·</span> Home
</h1>
```

Light Mode:
```jsx
<h1 className="app-title">
  Ago <span style={{ color: 'rgba(0,0,0,0.3)' }}>·</span> Home
</h1>
```

---

## Interaction Flows

### 1. Opening Menu
```
User taps menu button (≡)
  ↓
Backdrop fades in (300ms)
  ↓
Sheet slides up (350ms cubic-bezier)
  ↓
Opens to last active tab (or "View" if first time)
  ↓
Focus first interactive element
```

### 2. Switching Tabs
```
User taps "Filter" tab
  ↓
Active tab indicator moves
  ↓
Content crossfades (200ms)
  ↓
Save active tab to localStorage
```

### 3. Selecting Category
```
User taps "Home" in Filter tab
  ↓
Category highlights with Home color
  ↓
Wait 300ms
  ↓
Sheet closes
  ↓
Task list filters to Home tasks
  ↓
App title updates to "Ago · Home"
  ↓
Blue dot appears on menu button
  ↓
Save category to localStorage
```

### 4. Clearing Category Filter
```
User opens menu → Filter tab
  ↓
User taps "All"
  ↓
"All" button highlights blue
  ↓
Wait 300ms
  ↓
Sheet closes
  ↓
Task list shows all categories
  ↓
App title resets to "Ago"
  ↓
Blue dot removed (unless sort is non-default)
  ↓
Save to localStorage
```

### 5. Changing Sort
```
User opens menu → Sort tab
  ↓
User taps "Alphabetical"
  ↓
Checkmark appears, option highlights
  ↓
Wait 300ms
  ↓
Sheet closes
  ↓
Task list re-sorts alphabetically
  ↓
Blue dot appears on menu button
  ↓
Save to localStorage
```

### 6. Closing Menu

**Via backdrop:**
```
User taps backdrop
  ↓
Sheet slides down
  ↓
Backdrop fades out
  ↓
Both animations complete simultaneously (300ms)
```

**Via swipe down:**
```
User swipes down on sheet handle
  ↓
Sheet follows finger
  ↓
If swipe > 100px or velocity > 0.5
  ↓
Sheet animates closed
Else
  ↓
Sheet snaps back to open position
```

---

## Animation Timings

```css
/* Sheet slide */
.smart-menu-sheet {
  transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Backdrop fade */
.sheet-backdrop {
  transition: opacity 0.3s ease;
}

/* Tab content fade */
.tab-content {
  transition: opacity 0.2s ease;
}

/* Button hover */
.view-type-option,
.category-option,
.sort-option {
  transition: all 0.2s ease;
}

/* Blue dot appear/disappear */
.smart-menu-button::after {
  transition: opacity 0.2s ease;
}
```

---

## Accessibility

### ARIA Labels
```jsx
<button 
  className="smart-menu-button"
  aria-label="View and filter options"
  aria-expanded={isOpen}
  aria-haspopup="dialog"
>
  ≡
</button>

<div 
  className="smart-menu-sheet"
  role="dialog"
  aria-modal="true"
  aria-label="View and filter menu"
>
  <div 
    className="menu-tabs" 
    role="tablist"
    aria-label="Menu sections"
  >
    <button
      className="menu-tab"
      role="tab"
      aria-selected={activeTab === 'view'}
      aria-controls="view-panel"
      id="view-tab"
    >
      View
    </button>
    {/* Other tabs... */}
  </div>

  <div
    role="tabpanel"
    id="view-panel"
    aria-labelledby="view-tab"
    hidden={activeTab !== 'view'}
  >
    {/* View content */}
  </div>
</div>
```

### Keyboard Navigation
- **Tab** - Move through interactive elements
- **Shift+Tab** - Move backward
- **Escape** - Close menu
- **Arrow Left/Right** - Switch between tabs
- **Enter/Space** - Activate buttons
- **Swipe down gesture** - Close menu (touch)

### Focus Management
```javascript
// When menu opens
function openMenu() {
  // ... open animations
  
  // Focus first tab
  document.querySelector('.menu-tab.active')?.focus();
  
  // Trap focus within sheet
  trapFocus(sheetElement);
}

// When menu closes
function closeMenu() {
  // ... close animations
  
  // Return focus to menu button
  menuButtonRef.current?.focus();
  
  // Release focus trap
  releaseFocus();
}
```

---

## Implementation Checklist

### Phase 1: Toolbar Update
- [ ] Remove existing filter button
- [ ] Remove existing sort button  
- [ ] Add smart menu button with hamburger icon
- [ ] Add blue dot indicator logic
- [ ] Test button styling in dark mode
- [ ] Test button styling in light mode
- [ ] Add hover states
- [ ] Add active/pressed states

### Phase 2: Bottom Sheet Structure
- [ ] Create sheet component
- [ ] Add backdrop component
- [ ] Implement open/close animations
- [ ] Add sheet handle
- [ ] Test on various screen sizes
- [ ] Test dark mode styling
- [ ] Test light mode styling
- [ ] Add swipe-to-close gesture

### Phase 3: Tab Bar
- [ ] Create tab bar component
- [ ] Wire up tab switching
- [ ] Add tab transition animations
- [ ] Save/restore active tab preference
- [ ] Test keyboard navigation
- [ ] Test dark mode styling
- [ ] Test light mode styling

### Phase 4: View Tab
- [ ] Add "View Type" section title
- [ ] Create List option (selected by default)
- [ ] Create Calendar option (disabled state)
- [ ] Add "Coming soon" text to Calendar
- [ ] Test icon rendering
- [ ] Test dark mode states
- [ ] Test light mode states
- [ ] Test disabled state appearance

### Phase 5: Filter Tab
- [ ] Add "Category" section title
- [ ] Create category grid
- [ ] Add "All" option
- [ ] Add all standard categories
- [ ] Wire up category selection logic
- [ ] Implement category filtering
- [ ] Update app title when filtered
- [ ] Show/hide blue dot appropriately
- [ ] Test with dark mode category colors
- [ ] Test with light mode category colors
- [ ] Persist category selection

### Phase 6: Sort Tab
- [ ] Add "Sort By" section title
- [ ] Create sort options list
- [ ] Add all 4 sort options with checkmarks
- [ ] Wire up sort selection logic
- [ ] Implement sorting algorithms
- [ ] Show/hide blue dot appropriately
- [ ] Test dark mode styling
- [ ] Test light mode styling
- [ ] Persist sort preference

### Phase 7: Interactions
- [ ] Sheet auto-closes 300ms after selection
- [ ] Backdrop dismisses sheet
- [ ] Swipe down dismisses sheet
- [ ] Escape key dismisses sheet
- [ ] Focus management working
- [ ] Tab switching smooth
- [ ] All transitions working
- [ ] No layout shifts

### Phase 8: Polish
- [ ] Add haptic feedback (if on device)
- [ ] Test accessibility features
- [ ] Test keyboard navigation completely
- [ ] Test screen reader compatibility
- [ ] Test on actual iOS devices
- [ ] Test on Android devices (PWA)
- [ ] Test in Safari
- [ ] Test in Chrome
- [ ] Performance profiling
- [ ] Final dark/light mode checks

---

## Edge Cases to Handle

1. **No categories exist yet**
   - Only show "All" option
   - Add helpful empty state message

2. **Very long category names**
   - Truncate with ellipsis at 12 characters
   - Show full name in tooltip

3. **Many user categories (>12)**
   - Make category grid scrollable
   - Add scroll indicators

4. **Rapid repeated taps**
   - Debounce button presses (150ms)
   - Prevent multiple sheets opening

5. **Sheet open while task completed**
   - Keep sheet open
   - Update filtered count in background

6. **Filter changes with no matching tasks**
   - Show empty state in task list
   - Keep filter active (don't auto-clear)

7. **System theme changes while menu open**
   - React to theme change event
   - Update colors smoothly

8. **Landscape orientation**
   - Sheet max-height: 70vh
   - Ensure content doesn't overflow

---

## Design Assets Needed

### Icons (SVG, not emoji)

**Menu button icon** - Hamburger:
```svg
<svg width="20" height="20" viewBox="0 0 20 20">
  <line x1="3" y1="5" x2="17" y2="5" stroke="currentColor" strokeWidth="2"/>
  <line x1="3" y1="10" x2="17" y2="10" stroke="currentColor" strokeWidth="2"/>
  <line x1="3" y1="15" x2="17" y2="15" stroke="currentColor" strokeWidth="2"/>
</svg>
```

**List view icon**:
```svg
<svg width="24" height="24" viewBox="0 0 24 24">
  <rect x="4" y="5" width="16" height="2" rx="1" fill="currentColor"/>
  <rect x="4" y="11" width="16" height="2" rx="1" fill="currentColor"/>
  <rect x="4" y="17" width="16" height="2" rx="1" fill="currentColor"/>
</svg>
```

**Calendar view icon**:
```svg
<svg width="24" height="24" viewBox="0 0 24 24">
  <rect x="5" y="6" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="2" fill="none"/>
  <line x1="9" y1="4" x2="9" y2="8" stroke="currentColor" strokeWidth="2"/>
  <line x1="15" y1="4" x2="15" y2="8" stroke="currentColor" strokeWidth="2"/>
  <line x1="5" y1="10" x2="19" y2="10" stroke="currentColor" strokeWidth="2"/>
</svg>
```

---

## CSS Variables for Theming

```css
:root[data-theme="dark"] {
  --sheet-background: #1c1c1e;
  --sheet-backdrop: rgba(0, 0, 0, 0.5);
  --button-background: rgba(255, 255, 255, 0.08);
  --button-hover: rgba(255, 255, 255, 0.12);
  --button-active: rgba(255, 255, 255, 0.15);
  --text-primary: #ffffff;
  --text-secondary: rgba(255, 255, 255, 0.6);
  --separator: rgba(255, 255, 255, 0.1);
  --handle: rgba(255, 255, 255, 0.3);
}

:root[data-theme="light"] {
  --sheet-background: #ffffff;
  --sheet-backdrop: rgba(0, 0, 0, 0.3);
  --button-background: rgba(0, 0, 0, 0.04);
  --button-hover: rgba(0, 0, 0, 0.06);
  --button-active: rgba(0, 0, 0, 0.08);
  --text-primary: #000000;
  --text-secondary: rgba(0, 0, 0, 0.5);
  --separator: rgba(0, 0, 0, 0.1);
  --handle: rgba(0, 0, 0, 0.2);
}
```

---

## Notes for Cursor

1. **No changes to existing task cards** - they stay exactly as they are
2. **Search bar stays exactly as is** - only update the buttons next to it
3. **Calendar option is just a placeholder** - make it look disabled, clicking does nothing
4. **Use CSS custom properties for theming** - easier to maintain
5. **Test both themes thoroughly** - colors must meet WCAG AA contrast
6. **Preserve all existing functionality** - just reorganizing the UI
7. **Use existing font stack** - Inter or SF Pro Display
8. **Match existing border radius patterns** - 12px for buttons, 20px for sheet
9. **Smooth animations are critical** - iOS users expect polish
10. **Save all preferences to localStorage** - survive page refresh

---

**This spec is ready for implementation. All existing functionality is preserved, just reorganized into a cleaner interface.**
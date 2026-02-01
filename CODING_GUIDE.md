# AgoV5 Coding Guide

> Quick reference for AI assistants working in this codebase

## Architecture Overview

AgoV5 is a **Next.js 15 PWA** for task tracking with intervals. The codebase follows a **feature-based architecture** with strict separation of concerns.

### Tech Stack
- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript (strict mode)
- **Storage:** IndexedDB (Dexie.js)
- **Testing:** Vitest 3.2.4
- **Styling:** Tailwind CSS
- **UI:** Custom components (no external UI library)

## Folder Structure

```
src/
├── features/              # Feature modules (vertical slices)
│   ├── items/            # Task items feature
│   ├── categories/       # Category management
│   ├── calendar/         # Calendar view
│   ├── attachments/      # Files/photos
│   ├── navigation/       # Menus/navigation
│   └── settings/         # App settings
│
├── shared/               # Reusable code (horizontal slices)
│   ├── components/       # Shared UI components
│   │   ├── ui/          # Atomic components (CategorySquircle, StatusBadge)
│   │   ├── forms/       # Form controls (ToggleSwitch, SegmentedControl)
│   │   ├── layout/      # Layout components (SearchHeader, BackButton)
│   │   └── feedback/    # User feedback (ThreeDotMenu, FilterButton)
│   ├── hooks/           # Shared hooks (useDarkMode, useSwipeToClose)
│   └── utils/           # Utility functions
│       ├── dateUtils/   # Date/time utilities (7 modules)
│       └── colorUtils/  # Color utilities (5 modules)
│
├── app/                  # Next.js App Router (pages only)
│   ├── page.tsx         # Home page (orchestration)
│   ├── components/      # App-level components
│   ├── hooks/           # App-level hooks
│   └── items/[id]/      # Item detail routes
│
└── lib/                  # Infrastructure
    ├── db.ts            # IndexedDB setup (Dexie)
    ├── types.ts         # Global type definitions
    └── constants.ts     # App-wide constants
```

## Core Principles

### 1. File Size Limits
- **Simple components:** 150-200 lines (max 300)
- **Complex components:** 250-350 lines (max 600)
- **Utility modules:** 200-300 lines (max 600)
- **Page components:** 200-300 lines (max 700)

**If a file exceeds these limits, decompose it.**

### 2. Single Responsibility
- **Components:** One UI concern (form, list, modal, card)
- **Utilities:** One domain of logic (dates, colors, validation)
- **Pages:** Orchestration only (composition + routing)

### 3. Component Organization Pattern

```
ComponentName/
├── index.tsx              # Main component (orchestration)
├── types.ts               # Component-specific types
├── hooks/
│   ├── useComponentData.ts
│   └── useComponentActions.ts
├── components/            # Sub-components
│   └── SubComponent.tsx
├── utils/                 # Component utilities
│   └── helpers.ts
└── views/                 # View variants (if needed)
    ├── StandardView.tsx
    └── CompactView.tsx
```

### 4. Import Patterns

**Always use `@/` alias - never relative paths across features:**

```typescript
// ✅ CORRECT
import { formatAgo } from '@/shared/utils/dateUtils/formatting';
import { ItemCard } from '@/features/items/components/ItemCard';
import { CategorySquircle } from '@/shared/components/ui';

// ❌ WRONG
import { formatAgo } from '../../../shared/utils/dateUtils/formatting';
import { ItemCard } from '../../features/items/components/ItemCard';
```

**Barrel exports for multi-file modules:**
```typescript
// Import from index.ts
import { formatAgo, formatTimeLeft } from '@/shared/utils/dateUtils';
```

## Common Locations Reference

### Components

| Component | Path |
|-----------|------|
| ItemCard | `@/features/items/components/ItemCard` |
| NewItemSheet | `@/features/items/components/NewItemSheet` |
| EditItemSheet | `@/features/items/components/EditItemSheet` |
| CalendarView | `@/features/calendar/components/CalendarView` |
| CategoryPicker | `@/features/categories/components/CategoryPicker` |
| CategoryManagementSheet | `@/features/categories/components/CategoryManagementSheet` |
| SearchHeader | `@/shared/components/layout/SearchHeader` |
| BackButton | `@/shared/components/layout/BackButton` |
| CategorySquircle | `@/shared/components/ui/CategorySquircle` |
| ToggleSwitch | `@/shared/components/forms/ToggleSwitch` |

### Utilities

| Utility | Path | Purpose |
|---------|------|---------|
| Date formatting | `@/shared/utils/dateUtils/formatting` | `formatAgo()`, `formatTimeLeft()`, `formatInterval()` |
| Date parsing | `@/shared/utils/dateUtils/parsing` | `parseDateOnly()`, `dateToString()` |
| Date calculations | `@/shared/utils/dateUtils/calculations` | `diffDays()`, `calculateNextDue()` |
| Task status | `@/shared/utils/dateUtils/taskStatus` | `getTaskStatus()`, `getItemColor()` |
| Task grouping | `@/shared/utils/dateUtils/grouping` | `groupTasksForUpcomingView()` |
| Calendar helpers | `@/shared/utils/dateUtils/calendar` | `getCalendarDays()`, `getWeekStart()` |
| Color conversions | `@/shared/utils/colorUtils/conversions` | `hexToRgb()`, `rgbToHsl()` |
| Color accessibility | `@/shared/utils/colorUtils/accessibility` | `getContrastRatio()`, `getLuminance()` |

### Hooks

| Hook | Path | Purpose |
|------|------|---------|
| useTaskFiltering | `@/app/hooks/useTaskFiltering` | Filter tasks by search/category |
| useTaskSorting | `@/app/hooks/useTaskSorting` | Sort tasks by multiple methods |
| useScrollRestoration | `@/app/hooks/useScrollRestoration` | Restore scroll position |
| useDarkMode | `@/shared/hooks/useDarkMode` | Dark mode state management |
| useSwipeToClose | `@/shared/hooks/useSwipeToClose` | Swipe-to-close gesture |

### Types & Data

| Item | Path |
|------|------|
| Global types | `@/lib/types` |
| Database | `@/lib/db` |
| Constants | `@/lib/constants` |

## Code Patterns

### 1. Custom Hooks for Business Logic

**Extract complex logic into hooks:**

```typescript
// hooks/useNewItemForm.ts
export function useNewItemForm(initialDraft?: ItemDraft) {
  const [itemName, setItemName] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);

  const handleSubmit = async () => {
    // Business logic here
  };

  return {
    itemName,
    setItemName,
    categoryId,
    setCategoryId,
    handleSubmit,
  };
}

// Component uses the hook
export default function NewItemSheet() {
  const form = useNewItemForm();
  return <form onSubmit={form.handleSubmit}>...</form>;
}
```

### 2. View Components for Multiple Modes

**Separate view components for different render modes:**

```typescript
// ItemCard/index.tsx
export default function ItemCard({ item, viewMode }: Props) {
  if (viewMode === 'upcoming') return <UpcomingView item={item} />;
  if (viewMode === 'recent') return <RecentView item={item} />;
  return <StandardView item={item} />;
}
```

### 3. Sub-Components for Complex UI

**Break down complex forms into sub-components:**

```typescript
// NewItemSheet/index.tsx
export default function NewItemSheet() {
  const form = useNewItemForm();

  return (
    <Sheet>
      <ItemNameInput value={form.itemName} onChange={form.setItemName} />
      <CategorySelector value={form.categoryId} onChange={form.setCategoryId} />
      <LastDoneDatePicker value={form.lastDone} onChange={form.setLastDone} />
      <NotesAttachmentsSection />
    </Sheet>
  );
}
```

### 4. Barrel Exports for Modules

**Use index.ts to control exports:**

```typescript
// dateUtils/index.ts
export * from './formatting';
export * from './parsing';
export * from './calculations';
export * from './taskStatus';
export * from './grouping';
export * from './calendar';
export type * from './types';
```

## TypeScript Guidelines

### Type Definitions
- **Global types:** `@/lib/types.ts`
- **Component types:** `ComponentName/types.ts`
- **Never duplicate type definitions**
- **Always use strict mode**

### Type Imports
```typescript
// Prefer type-only imports when possible
import type { Item, Category } from '@/lib/types';

// Use barrel exports for component types
import type { ItemCardProps } from '@/features/items/components/ItemCard/types';
```

## Testing

### Test Organization
- **Co-locate tests:** `ComponentName.test.tsx` next to `ComponentName.tsx`
- **Test framework:** Vitest 3.2.4 (not Jest)
- **Mocking:** Use `vi.mock()` and `vi.spyOn()`

### Running Tests
```bash
npm run test           # Run all tests
vitest --watch         # Watch mode
npm run test:coverage  # Coverage report
```

## PWA Considerations

- **'use client' directive:** Required for client-side components in App Router
- **Service worker:** Standalone JS file (update cache version for major changes)
- **Offline support:** Don't break IndexedDB operations
- **Manifest:** Located in `/public/manifest.json`

## Next.js Specifics

### App Router Structure
- **Pages:** `src/app/` directory (don't modify structure)
- **API routes:** Keep in place (don't move)
- **Dynamic routes:** `[id]/` folders for dynamic segments
- **Layouts:** Use `layout.tsx` for shared layouts

### Client vs Server Components
- Most components are client components ('use client')
- Pages orchestrate and may fetch data
- Keep data fetching in pages or hooks

## Common Pitfalls to Avoid

### ❌ Don't Do This

```typescript
// Circular dependencies
// types.ts imports ItemCard, ItemCard imports types

// Prop drilling
<Component prop1={x} prop2={y} prop3={z} ... prop10={w} />

// Over-abstraction
<GenericWrapper mode="special" variant="custom" theme="dark" size="medium" />

// Relative imports across features
import { Component } from '../../../features/items/Component';

// Breaking memoization
// Extracting without preserving useMemo/useCallback
```

### ✅ Do This Instead

```typescript
// Keep types.ts pure (no component imports)
// Components import types

// Use composition or context for deep prop passing
<FormProvider value={formState}>
  <Component />
</FormProvider>

// Keep components domain-specific
<ItemCard item={item} viewMode="upcoming" />

// Always use @/ alias
import { Component } from '@/features/items/Component';

// Preserve memoization in extracted hooks
function useSortedItems(items: Item[]) {
  return useMemo(() => sortItems(items), [items]);
}
```

## Quick Checklist for New Code

When adding/modifying code, ensure:

- [ ] Uses `@/` import alias (not relative paths)
- [ ] Component is <350 lines (extract if larger)
- [ ] Business logic is in custom hooks
- [ ] Types are defined (no implicit `any`)
- [ ] Tests are co-located with source
- [ ] Follows existing naming conventions
- [ ] No circular dependencies
- [ ] 'use client' directive if using client features
- [ ] No breaking changes to offline functionality

## Prompt Templates for AI Assistants

### For New Components
```
Create a new [component name] component in @/features/[feature]/components/[ComponentName]/
- Follow the standard component organization pattern
- Extract business logic into custom hooks
- Keep the main component <300 lines
- Use TypeScript strict mode
- Include types in types.ts
```

### For Refactoring
```
Refactor [component path] following these patterns:
- Extract business logic into hooks/
- Break complex UI into sub-components in components/
- Keep imports using @/ alias
- Preserve existing behavior (no breaking changes)
- Maintain test coverage
```

### For New Features
```
Add [feature description] to the app:
- Place in appropriate feature module (@/features/[name]/)
- Use existing shared components from @/shared/components/
- Follow date formatting patterns from @/shared/utils/dateUtils/
- Ensure TypeScript strict mode compliance
- Add tests co-located with source files
```

## Resources

- **Types:** `@/lib/types.ts` - Check here first for existing types
- **Constants:** `@/lib/constants.ts` - App-wide constants (intervals, colors)
- **Database:** `@/lib/db.ts` - IndexedDB schema and operations
- **Recent commits:** Check git history for examples of recent patterns

## Version Info

- **Next.js:** 15.x (App Router)
- **React:** 19.x
- **TypeScript:** 5.x (strict mode)
- **Vitest:** 3.2.4
- **Node:** 18+ required

---

**Last Updated:** 2026-01-31
**Architecture Version:** Post-refactoring (8 phases complete)

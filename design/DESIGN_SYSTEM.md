# StaffHub Design System

## Color Palette

The palette is warm and approachable — built around teal/emerald as the primary action color
with neutral grays for structure. **No purple tones.**

### Primary (Teal)
| Token           | Value     | Usage                              |
|-----------------|-----------|------------------------------------|
| primary-50      | #f0fdfa   | Lightest background tint           |
| primary-100     | #ccfbf1   | Hover backgrounds                  |
| primary-200     | #99f6e4   | Light accents                      |
| primary-300     | #5eead4   | Borders, decorations               |
| primary-400     | #2dd4bf   | Secondary buttons                  |
| primary-500     | #14b8a6   | **Main action color**              |
| primary-600     | #0d9488   | Button hover                       |
| primary-700     | #0f766e   | Active/pressed state               |
| primary-800     | #115e59   | Dark accents                       |
| primary-900     | #134e4a   | Deep backgrounds                   |

### Neutral (Slate)
| Token           | Value     | Usage                              |
|-----------------|-----------|------------------------------------|
| neutral-50      | #f8fafc   | Page background                    |
| neutral-100     | #f1f5f9   | Card/surface background            |
| neutral-200     | #e2e8f0   | Borders, dividers                  |
| neutral-300     | #cbd5e1   | Disabled state                     |
| neutral-400     | #94a3b8   | Placeholder text                   |
| neutral-500     | #64748b   | Secondary text                     |
| neutral-600     | #475569   | Body text                          |
| neutral-700     | #334155   | Headings                           |
| neutral-800     | #1e293b   | Primary text                       |
| neutral-900     | #0f172a   | Sidebar / dark surfaces            |

### Semantic
| Token     | Value     | Usage                |
|-----------|-----------|----------------------|
| success   | #10b981   | Approved, online     |
| warning   | #f59e0b   | Pending, caution     |
| error     | #ef4444   | Rejected, failed     |
| info      | #0ea5e9   | Informational        |

---

## Typography

Font: **Vazirmatn** (Persian-optimized, variable weight, free on Google Fonts)

| Token       | Size   | Weight | Line Height | Usage                    |
|-------------|--------|--------|-------------|--------------------------|
| heading-xl  | 24px   | 700    | 1.3         | Page titles              |
| heading-lg  | 20px   | 600    | 1.35        | Section headers          |
| heading-md  | 16px   | 600    | 1.4         | Card titles              |
| body-lg     | 16px   | 400    | 1.6         | Lead paragraphs          |
| body-md     | 14px   | 400    | 1.6         | Default body text        |
| body-sm     | 12px   | 400    | 1.5         | Captions, helper text    |
| label       | 14px   | 500    | 1.4         | Form labels, nav items   |
| number      | 14px   | 500    | 1.4         | Tabular/numeric data     |

---

## Spacing Scale

Based on 4px grid:

| Token  | Value |
|--------|-------|
| 0      | 0     |
| 1      | 4px   |
| 2      | 8px   |
| 3      | 12px  |
| 4      | 16px  |
| 5      | 20px  |
| 6      | 24px  |
| 8      | 32px  |
| 10     | 40px  |
| 12     | 48px  |
| 16     | 64px  |

---

## Border Radius

| Token   | Value |
|---------|-------|
| sm      | 4px   |
| md      | 8px   |
| lg      | 12px  |
| xl      | 16px  |
| full    | 9999px|

---

## Shadows

| Token   | Value                                    |
|---------|------------------------------------------|
| sm      | 0 1px 2px rgba(0,0,0,0.05)              |
| md      | 0 4px 6px -1px rgba(0,0,0,0.1)          |
| lg      | 0 10px 15px -3px rgba(0,0,0,0.1)        |

---

## Component Patterns

### Buttons
- **Primary**: bg-primary-500, white text, rounded-lg, hover: bg-primary-600
- **Secondary**: bg-primary-50, primary-700 text, hover: bg-primary-100
- **Ghost**: transparent, neutral-600 text, hover: neutral-100 bg
- **Danger**: bg-error, white text, hover: darker red
- Sizes: sm (h-8 px-3), md (h-10 px-4), lg (h-12 px-6)

### Cards
- bg-white, rounded-xl, shadow-sm, border neutral-200
- Padding: 24px (6)
- Title in heading-md weight-600

### Tables
- Striped rows (neutral-50 alternating)
- Header: bg-neutral-100, text-neutral-600, uppercase label size
- Sticky header
- Row hover: bg-primary-50

### Forms
- Input height: 40px (md), 48px (lg)
- Border: neutral-300, focus: primary-500 ring
- Label above input, body-sm text-neutral-600
- Error: text-error, border-error

### Status Badges
- PENDING: bg-warning/10, text-warning
- APPROVED: bg-success/10, text-success
- REJECTED: bg-error/10, text-error
- EXPIRED: bg-neutral-200, text-neutral-500
- CANCELLED: bg-neutral-200, text-neutral-500

---

## Layout

### Sidebar (RTL, right side in Persian mode)
- Width: 260px (desktop), collapsible to 72px
- Background: neutral-900
- Text: neutral-300, active: white with primary-500 indicator

### Header
- Height: 64px
- Background: white
- Border-bottom: neutral-200
- Contains: breadcrumb, user avatar, notifications

### Content Area
- Max-width: 1280px
- Padding: 24px
- Background: neutral-50

### Responsive Breakpoints
- sm: 640px
- md: 768px
- lg: 1024px
- xl: 1280px

---

## RTL / Internationalization

- Default direction: RTL (Persian)
- All layouts mirror for RTL
- Date displays: Shamsi (Jalali) calendar
- Number format: Persian digits optional, but Latin digits for data
- Font: Vazirmatn loaded from Google Fonts

---

## Accessibility

- All interactive elements: min 44x44px touch target
- Focus rings visible on keyboard navigation
- Color contrast: WCAG AA minimum (4.5:1 for body text)
- Form errors announced to screen readers
- Skip-to-content link

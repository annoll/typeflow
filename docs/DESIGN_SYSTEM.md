# Typeflow: Design System

**Status:** v0.1. Layout A and the on-screen keyboard approved in the HTML mockup, 16 December 2026.

## 1. Brand identity

- **Name:** Typeflow
- **Personality:** calm, precise, encouraging
- **Principle:** the text you type is the loudest thing on screen
- **Wordmark:** "typeflow" in lowercase, Geist Sans 600. No logo mark for the MVP.
- **Voice:** short and factual. "Accuracy 92%. Most missed: r, t." No hype, no shaming.

## 2. Color tokens

One accent (indigo). Color always carries a second cue (underline, icon, or label).

| Token | Light | Dark | Use |
|---|---|---|---|
| `bg` | `#FAFAFA` | `#0B0B0D` | Page |
| `surface` | `#FFFFFF` | `#141417` | Cards, menus |
| `surface-muted` | `#F4F4F5` | `#1C1C21` | Hover, segmented track |
| `border` | `#E4E4E7` | `#27272A` | Decorative dividers only |
| `border-strong` | `#85858E` | `#6B6B74` | Input and control boundaries |
| `text` | `#18181B` | `#F4F4F5` | Primary text, correctly typed characters |
| `text-muted` | `#52525B` | `#A1A1AA` | Labels, secondary text |
| `text-untyped` | `#6E6E77` | `#878791` | Upcoming characters |
| `accent` | `#4F46E5` | `#818CF8` | Caret, primary button, active state, chart line |
| `accent-fg` | `#FFFFFF` | `#0B0B0D` | Text on accent |
| `error` | `#C81E1E` | `#F87171` | Mistyped characters, errors |
| `success` | `#15803D` | `#4ADE80` | Personal best |
| `warning` | `#B45309` | `#FBBF24` | Invalid result, Caps Lock |

## 3. Themes

- Options: Light, Dark, System (default).
- Dark uses a near-black base, not pure black.
- Elevation comes from surface color and 1px borders, not heavy shadows.
- Apply the theme before first paint to avoid a flash.

## 4. Typography

- **UI:** Geist Sans
- **Typing and metrics:** Geist Mono with `tabular-nums`
- Load both through `next/font/local` from files in `src/app/fonts`, so builds don't depend on Google Fonts.
- Disable font ligatures in the typing area.

| Token | Mobile | Desktop (≥1024px) | Weight | Use |
|---|---|---|---|---|
| `display` | 48/52 | 64/68 | 600 mono | Result WPM |
| `h1` | 24/32 | 30/36 | 600 | Page titles |
| `h2` | 18/28 | 20/28 | 600 | Section titles |
| `body` | 16/24 | 16/24 | 400 | UI text |
| `small` | 14/20 | 14/20 | 400 | Secondary |
| `caption` | 12/16 | 12/16 | 500 | Metric labels |
| `typing` | 22/36 | 30/48 | 400 mono | Typing text |

Typing size setting: S, M (default, the values above), L. Use `rem` so browser zoom works.

## 5. Spacing and layout

- 4px base scale: 4, 8, 12, 16, 24, 32, 48, 64, 96
- Page gutter: 16px mobile, 24px tablet, 32px desktop
- Max widths: typing and results 880px, statistics 1040px, settings 640px
- Header height: 56px mobile, 64px desktop

## 6. Radius, borders, effects

| Token | Value | Use |
|---|---|---|
| `radius-sm` | 6px | Chips, inline items |
| `radius-md` | 8px | Buttons, inputs |
| `radius-lg` | 12px | Cards, dialogs |
| `radius-full` | 9999px | Toggles |

Shadow only on floating layers (menus, dialogs). The one exception is the pressed-key glow on the on-screen keyboard. No gradients or glass effects.

## 7. Component specifications

| Component | Spec |
|---|---|
| **Button** | Variants: primary, secondary, ghost, danger. Height 40px desktop, 44px touch. `radius-md`. States: default, hover, focus, active, disabled, loading. |
| **IconButton** | 40px (44px touch), requires `aria-label`. |
| **SegmentedControl** | Mode and length selection. Radio-group semantics. Selected: `surface` fill and `text`. |
| **Toggle** | Punctuation, numbers, settings. Visible label, not color alone. |
| **TopNav** | Wordmark left, links right. Active link: `text` plus 2px accent underline. |
| **ConfigBar** | One row of controls above the text. Collapses to a single "Test settings" button on mobile. |
| **TypingArea** | 3 visible lines, no card, border or focus outline. Current line stays in the middle after line one. Without focus: text at 30% opacity with a centered click or tap prompt. |
| **Caret** | 2px accent line (default), block, or underline. Blinks only when idle. |
| **Character states** | Untyped: `text-untyped`. Correct: `text`. Incorrect: `error` plus underline. Extra: `error` plus dotted underline. Missed: underline in `error`. |
| **MetricStat** | `caption` label over mono value. |
| **ResultSummary** | WPM and accuracy large, the rest secondary. |
| **Chart** | One accent line, muted gridlines, text summary for screen readers. |
| **OnScreenKeyboard** | Desktop only (1024px and up, with a mouse or trackpad). Modes: Off, Glow, Guide. Keys 44×42px (30px high when the screen is under 760px tall), 6px gap, `radius-md`, `surface` fill, 1px `border` with 3px bottom edge. Pressed correct: `accent` fill, `accent-fg`, 16px `accent` glow, 2px press. Pressed wrong: same in `error`. Guide: next key has `accent` border and bold label. Glow lasts 140ms. Reduced motion: color change only. Hidden from screen readers. |
| **Card** | `surface`, 1px `border`, `radius-lg`, 16px or 24px padding. Never around the typing area. |
| **Dialog** | For destructive confirmations only. Focus trapped, Esc closes. |
| **Toast** | Short confirmations such as "Data exported". |

## 8. Motion and icons

- Durations: 100ms (hover), 150ms (caret), 200ms (view change)
- Easing: `cubic-bezier(0.2, 0, 0, 1)`
- Never animate individual typed characters.
- Respect `prefers-reduced-motion`.
- Lucide icons, 18px or 20px, 1.75 stroke.

## 9. Responsive tokens

| Name | Range | Behavior |
|---|---|---|
| base | 0–639px | Single column, compact header, config in a sheet |
| `sm` | 640–767px | Inline config where it fits |
| `md` | 768–1023px | Two-column stats |
| `lg` | ≥1024px | Desktop type scale |

Design at 360px first. Minimum supported width is 320px. Touch targets are at least 44×44px.

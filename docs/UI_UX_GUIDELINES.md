# Typeflow: UI/UX Guidelines

**Status:** v0.1. Test layout A approved 16 December 2026
**Tokens and components:** DESIGN_SYSTEM.md

## 1. Principles

1. Typing comes first. Everything else gets quieter.
2. No interruptions: no modals, pop-ups, or onboarding before the first test.
3. One primary action per screen.
4. Desktop and mobile are designed together, not adapted later.

## 2. Navigation

```
typeflow                    Practice   Stats   Settings
```

- No sidebar, no hamburger. Three links fit on mobile.
- The wordmark goes to the test.
- Leaderboard is not shown until it exists. No "coming soon" tabs.
- While a test is running, the header and config fade out. They return on pause, finish, restart, or pointer movement. Hidden controls must not receive accidental taps.

## 3. Screen architecture

| Route | Screen | Primary action |
|---|---|---|
| `/` | Typing test and results (same screen) | Type / restart |
| `/practice` | Drill picker, then the drill | Start drill |
| `/stats` | Summary, trends, weak keys, history | Practice weak keys |
| `/settings` | Preferences and data | Change setting |

Results are a view state of `/`, not a separate route. This keeps restart instant.

## 4. Layouts

### 4.1 Test, desktop (layout A, Focus)

```
┌──────────────────────────────────────────────────┐
│ typeflow                 Practice Stats Settings │
│                                                  │
│   [Time|Words]  [15 30 60 120]  punct  numbers   │
│                                                  │
│   28                                             │
│   the quick river moves past the old stone       │
│   bridge while people walk along the path        │
│   toward the market near the center of town      │
│                                                  │
│                    ↻ Restart                     │
│                  Esc to restart                  │
└──────────────────────────────────────────────────┘
```

- Optional on-screen keyboard sits below Restart. A keyboard button in the config bar switches Off, Glow, Guide in place, without restarting.
- Default is Off on the test and Guide in practice drills. It is never shown on mobile or on results.

### 4.2 Test, mobile with keyboard open

```
┌────────────────────────┐
│ typeflow      (hidden  │
│                while   │
│ 28         ↻   typing) │
│ the quick river moves  │
│ past the old stone     │
│ bridge while people    │
├────────────────────────┤
│     soft keyboard      │
└────────────────────────┘
```

- Keep timer, restart, and three lines inside the **visual** viewport.
- "Test settings" opens a bottom sheet, only before or after a test.

### 4.3 Results

```
Desktop                                Mobile
  WPM      Accuracy                      WPM   Accuracy
  72       96%                           72    96%
  [ WPM over time chart ]                raw   consistency
  raw · consistency · chars · time       [ chart ]
  Most missed:  r  t  y                  Most missed: r t y
  [Next test]  [Practice weak keys]      [Next test]
                                         [Practice weak keys]
```

### 4.4 Statistics
Three tabs, to limit scrolling (approved 17 December 2026). A Physical or Touch switch applies to all of them and starts on the current device.

- **Overview:** summary → WPM and accuracy trends → weak keys
- **Bests:** personal best for each setup
- **History:** 20 tests, then "Show more". Desktop uses a table, mobile uses stacked rows.

### 4.5 Settings
One column in groups: Appearance, Typing, Data. Changes save immediately.

## 5. Interaction patterns

### Test states

```
ready → running → finished
  ↑        │          │
  └────────┴──restart─┘
running → paused (focus lost) → running
```

- **Ready:** text is focused on desktop. On mobile show "Tap to start typing".
- **Running:** timer began on the first character.
- **Paused:** dim the text and show "Click or tap to resume". Time does not count. A paused test is marked invalid for bests. Hiding the soft keyboard also pauses.
- **Focus:** the typing area has no outline. The caret shows focus. Without focus, the text dims and shows a click or tap prompt.
- **Finished:** ignore typing for 500ms so trailing keystrokes do not restart or click anything.

### Keyboard

| Key | Action |
|---|---|
| Any character | Type (starts test) |
| Space | Submit word |
| Backspace | Delete character. Can return to the previous word only if it had errors. |
| Ctrl/Alt + Backspace | Delete word |
| Esc | Restart |
| Tab | Normal focus movement. Never hijacked. |
| Enter on results | Activates the focused "Next test" button. Space does nothing, to avoid skipping results by habit. |

### Touch
- Tapping the text focuses a real input element.
- Turn off autocorrect, autocapitalize, and spellcheck. Some keyboards ignore these, so test on real devices.
- Do not zoom or scroll the page on focus.
- Block paste and drop in the typing input.

### Feedback
- Caps Lock on: show a warning above the text when detectable.
- New personal best: a quiet label. No confetti.
- Changing a test option restarts immediately.
- Destructive actions (reset data) require confirmation.

## 6. Accessibility

Target: WCAG 2.2 AA.

- Full keyboard operation with visible focus: 2px accent ring, 2px offset.
- Skip link to main content.
- The typing input has a label and instructions. Upcoming words are readable by screen readers.
- Do not announce every keystroke. Use a polite live region for test start, finish, and results.
- Errors are shown with underline as well as color.
- Charts have a text summary or data table.
- Respect reduced motion and 200% zoom.
- Offer longer tests and word mode so nobody is forced into time pressure.

## 7. Loading, empty, error, success

| Situation | What the user sees |
|---|---|
| Test loading | Text placeholder at final height, no layout shift |
| Stats loading | Skeletons matching card sizes |
| No history | "No tests yet. Finish one test to see your progress." + Start test |
| One data point | Summary values, and "Trends appear after 2 tests" |
| Not enough weak-key data | "Not enough data yet." + Start a test |
| Storage unavailable | Banner: "Results can't be saved in this browser mode." Testing still works. |
| Save failed | "Couldn't save this result." + Retry. Result stays on screen. |
| Invalid result | Warning label with the reason |
| Bad import file | "This file isn't a Typeflow export. Nothing was changed." |
| Route error | Short message + Reload |
| Export or reset done | Toast confirmation |

# Typeflow: Development Rules

**Status:** Draft v0.1, pending approval

## 1. Workflow

1. One feature or file group at a time.
2. Show the plan and file list before implementing.
3. Show the diff before applying.
4. Don't touch unrelated files.
5. Verify (type check, lint, tests, manual check) before the next step.
6. Get approval before new dependencies or architectural changes.
7. Update the matching document when a decision changes.

## 2. Coding standards

- ESLint and Prettier. Zero errors and zero type errors before merge.
- Named exports, except where Next.js requires default exports.
- Absolute imports with `@/`.
- Early returns over nested conditions.
- No magic numbers. Put limits and thresholds in one constants file.
- Comments explain why, not what.
- No `console.log` in commits.

## 3. File organization

Create folders only when the first file needs them.

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── practice/page.tsx
│   ├── stats/page.tsx
│   ├── settings/page.tsx
│   └── globals.css
├── components/
│   ├── ui/            # Button, Toggle, SegmentedControl
│   └── layout/        # TopNav
├── features/
│   ├── typing/        # components, hooks, engine
│   ├── results/
│   ├── practice/
│   ├── stats/
│   └── settings/
├── lib/
│   ├── db/            # repository and Dexie adapter
│   └── utils/
└── data/words/        # word lists
e2e/
```

## 4. Component organization

- `components/ui`: generic, no business logic.
- `features/*`: may import from `components` and `lib`.
- Shared typing code is exposed from `features/typing`. Practice reuses it.
- Pages compose features and stay thin.
- Features don't import each other's internal files.

## 5. Naming

| Item | Convention | Example |
|---|---|---|
| Component file and name | PascalCase | `TypingArea.tsx` |
| Hook | `use` + camelCase | `useTypingTest.ts` |
| Other files | kebab-case | `calculate-metrics.ts` |
| Types | PascalCase | `SessionRecord` |
| Constants | UPPER_SNAKE_CASE | `IDLE_LIMIT_MS` |
| Booleans | `is`, `has`, `can` | `isRunning` |
| Events | `onX` prop, `handleX` function | `onRestart` |
| Tests | next to source | `calculate-metrics.test.ts` |

## 6. Reusability

- Reuse an existing component before creating one.
- Extract on the third real use, or earlier if the logic is clearly shared.
- Prefer composition over many boolean props.
- One typing engine and one TypingArea for both test and drills.

## 7. Performance standards

| Measure | Budget |
|---|---|
| Keystroke to screen update | Under 16ms on a mid-range phone |
| LCP (75th percentile) | 2.5s or less |
| INP | 200ms or less |
| CLS | 0.1 or less |
| First-load JavaScript on `/` | Target 170KB gzipped or less; measure in stage 1 |

- A keystroke re-renders only the affected word and caret. Memoize words.
- Render a limited window of words.
- Move the caret with `transform`.
- No storage writes while typing. Save when the test ends.
- Lazy load charts so they don't block the test.

## 8. Testing requirements

- Every metric and engine rule has unit tests with hand-calculated expected values.
- A bug fix includes a test that fails without the fix.
- Critical end-to-end flows pass before release.
- Input changes require the device check in TECH_STACK.md §8.

## 9. Definition of done

- [ ] Matches the design system and UI/UX guidelines
- [ ] Works at 360px and desktop widths
- [ ] Works in light and dark
- [ ] Keyboard accessible with visible focus
- [ ] Loading, empty, and error states handled
- [ ] Type check, lint, and tests pass
- [ ] Documents updated if behavior changed

## 10. Git

- Small commits with `type: description` (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`).
- One branch per feature. Keep `main` deployable.

# Typeflow: Tech Stack

**Status:** Draft v0.1, pending approval
**Versions checked:** 16 December 2026. Recheck when the project is created.

## 1. Core

| Layer | Choice | Note |
|---|---|---|
| Framework | Next.js 16 (App Router) | Use the latest patched 16.x release. A security release was scheduled for 15 December 2026, so check the advisory. |
| UI | React (version installed by Next.js) | |
| Language | TypeScript, strict | Use the version `create-next-app` installs. Don't force a newer major. |
| Styling | Tailwind CSS v4 | CSS-first config with `@theme` |
| Package manager | npm | `package-lock.json` is committed |
| Hosting | Vercel | Check plan terms before any commercial use |

## 2. Architecture

- Pages and layouts are Server Components by default.
- `"use client"` only on interactive parts: typing test, charts, settings, stats data.
- No server database, API routes, or auth in the MVP.

```
UI (components)
   ↓
Hooks (useTypingTest, useStats)
   ↓
Domain (pure TypeScript: engine, metrics, weak keys, word generator)
   ↓
Data (repository interface → Dexie now, server adapter later)
```

The domain layer imports no React, Next.js, or storage code.

**Hydration:** word text is random and settings live in the browser, so generate text on the client and render a fixed-height placeholder first.

## 3. TypeScript conventions

- `strict: true` and `noUncheckedIndexedAccess: true`
- No `any`. Use `unknown` and narrow.
- Discriminated unions for state:

```ts
type TestStatus = "ready" | "running" | "paused" | "finished";

type TestMode =
  | { kind: "time"; seconds: 15 | 30 | 60 | 120 }
  | { kind: "words"; count: 10 | 25 | 50 | 100 };
```

- `type` for unions and data, `interface` for contracts such as the repository.

## 4. Tailwind setup

```css
/* app/globals.css */
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

:root { --bg: #fafafa; --text: #18181b; --accent: #4f46e5; }
.dark { --bg: #0b0b0d; --text: #f4f4f5; --accent: #818cf8; }

@theme inline {
  --color-bg: var(--bg);
  --color-text: var(--text);
  --color-accent: var(--accent);
}
```

The full token list is in DESIGN_SYSTEM.md. Components use token classes (`bg-bg`, `text-accent`), never raw hex.

## 5. Dependencies

| Package | Why | When |
|---|---|---|
| `zustand` | Small persisted settings store | Stage 1 |
| `next-themes` | Theme without flash | Stage 1 |
| `prettier` (dev) | Formatting | Stage 1 |
| `lucide-react` | Icons | Stage 1 |
| `clsx` + `tailwind-merge` | Class composition | Stage 1 |
| `dexie` + `dexie-react-hooks` | History in IndexedDB | Stage 4 |
| `zod` | Validate imported files and stored data | Stage 7, with import |
| `fake-indexeddb` (dev) | Test the repository without a browser | Stage 4 |
| `recharts` | Result and stats charts, lazy loaded | Stage 4 |
| `motion` | View transitions only. Try CSS first. | Stage 7 |
| `vitest`, Testing Library | Unit and component tests | Stage 2 |
| `@playwright/test`, `@axe-core/playwright` | End-to-end and accessibility | Stage 3 |

Add radio group, dialog, and toggle primitives (for example Radix) only when building them accessibly by hand is not worth it.

**Not needed for the MVP:** Redux, TanStack Query, an ORM, an auth library, a CMS.

## 6. State management

| State | Where | Why |
|---|---|---|
| Live test (words, input, cursor, timing) | `useReducer` around the pure engine | Local, predictable, testable |
| Preferences | Zustand with `persist` | Shared across routes |
| History | Dexie queries | The database is the source |
| Theme | `next-themes` | Handles first paint |
| Test mode from links | URL params, for example `/practice?drill=weak` | Shareable |

Timing rules:
- Compute elapsed time from `performance.now()` differences. Never count interval ticks.
- The interval only refreshes the display.
- Read input from `beforeinput`/`input` events, not `keydown`. Android keyboards often do not report real keys on `keydown`.
- Handle composition events so predictive keyboards don't duplicate characters.

## 7. Data persistence

```ts
interface SessionRecord {
  id: string;
  schemaVersion: 1;
  createdAt: string;            // ISO 8601
  kind: "test" | "drill";
  mode: TestMode;
  wordList: "common200" | "common1000";
  punctuation: boolean;
  numbers: boolean;
  input: "physical" | "touch";  // heuristic detection
  durationMs: number;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  chars: { correct: number; incorrect: number; extra: number; missed: number };
  samples: { second: number; rawWpm: number; errors: number }[];
  keyStats: Record<string, { attempts: number; errors: number }>;
  valid: boolean;
}

interface SessionRepository {
  save(record: SessionRecord): Promise<void>;
  list(limit?: number): Promise<SessionRecord[]>;
  replaceAll(records: SessionRecord[]): Promise<void>;
  clear(): Promise<void>;
}
```

- Store aggregated key stats, not raw keystroke logs.
- Version the schema and write migrations.
- Offer JSON export and import, since browser storage can be cleared.
- Handle blocked storage and quota errors.

**Later:** Supabase (auth and Postgres) is the natural choice for sync and leaderboard. Do not install it now. Leaderboard scores must be validated on the server.

## 8. Testing strategy

| Level | Covers |
|---|---|
| Unit (most important) | Engine, metrics, weak keys, generator, import validation |
| Component | TypingArea states, config controls |
| End-to-end | Complete a test, save, see it in stats, restart, theme |
| Accessibility | axe on each route in both themes |
| Manual device check | Every release that touches input |

**Device list:** Android Chrome with Gboard (and SwiftKey if available), iOS Safari, desktop Chrome, Firefox, Safari. Emulators don't reproduce soft-keyboard behavior well. If no iPhone is available, borrow one or use a real-device service before launch.

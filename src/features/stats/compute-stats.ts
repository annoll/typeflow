import { configKey } from "@/features/results/personal-best";
import type { SessionRecord } from "@/lib/db/session-repository";

/*
 * Every function expects records newest first, as the repository lists them.
 * Invalid results count as activity but never toward speed, accuracy or keys.
 */

export const RECENT_LIMIT = 50;
export const MIN_KEY_ATTEMPTS = 20;

export type InputType = SessionRecord["input"];

/** Finished tests for one input type. Drills are not tests. */
export function testsFor(
  records: readonly SessionRecord[],
  input: InputType,
): SessionRecord[] {
  return records.filter((r) => r.kind === "test" && r.input === input);
}

const average = (values: readonly number[]) =>
  values.length === 0
    ? null
    : values.reduce((sum, value) => sum + value, 0) / values.length;

/** Speed and accuracy are null until there is a valid test. */
export function summarizeTests(tests: readonly SessionRecord[]) {
  const counted = tests.filter((test) => test.valid);
  const speeds = counted.map((test) => test.wpm);

  return {
    completed: tests.length,
    timeMs: tests.reduce((sum, test) => sum + test.durationMs, 0),
    averageWpm: average(speeds),
    bestWpm: speeds.length === 0 ? null : Math.max(...speeds),
    averageAccuracy: average(counted.map((test) => test.accuracy)),
  };
}

/** The most recent valid tests, oldest first, ready to plot. */
export function trendPoints(tests: readonly SessionRecord[]) {
  return tests
    .filter((test) => test.valid)
    .slice(0, RECENT_LIMIT)
    .reverse()
    .map(({ createdAt, wpm, accuracy }) => ({ createdAt, wpm, accuracy }));
}

/** Round bounds in steps of 20, so the gridlines are whole numbers. */
export function wpmDomain(values: readonly number[]): [number, number] {
  const low = Math.floor(Math.min(...values) / 10) * 10;
  const steps = Math.max(1, Math.ceil((Math.max(...values) - low) / 20));
  return [low, low + steps * 20];
}

/** Starts at 90 or lower, so small changes don't look dramatic. */
export function accuracyDomain(values: readonly number[]): [number, number] {
  return [Math.min(90, Math.floor(Math.min(...values) / 10) * 10), 100];
}

export type WeakKey = {
  key: string;
  attempts: number;
  errors: number;
  /** Percent of attempts that were wrong. */
  errorRate: number;
};

/** Includes drills, which are practice on the same keys. */
function keyTotals(records: readonly SessionRecord[], input: InputType) {
  const totals = new Map<string, { attempts: number; errors: number }>();
  const recent = records
    .filter((r) => r.valid && r.input === input)
    .slice(0, RECENT_LIMIT);

  for (const record of recent) {
    for (const [key, stat] of Object.entries(record.keyStats)) {
      const total = totals.get(key) ?? { attempts: 0, errors: 0 };
      totals.set(key, {
        attempts: total.attempts + stat.attempts,
        errors: total.errors + stat.errors,
      });
    }
  }

  return totals;
}

/** False until some key has been typed often enough to judge. */
export function hasKeyData(
  records: readonly SessionRecord[],
  input: InputType,
): boolean {
  return [...keyTotals(records, input).values()].some(
    (total) => total.attempts >= MIN_KEY_ATTEMPTS,
  );
}

export function weakKeys(
  records: readonly SessionRecord[],
  input: InputType,
  limit = 5,
): WeakKey[] {
  return [...keyTotals(records, input)]
    .filter(([, t]) => t.attempts >= MIN_KEY_ATTEMPTS && t.errors > 0)
    .map(([key, t]) => ({
      key,
      ...t,
      errorRate: (t.errors / t.attempts) * 100,
    }))
    .sort((a, b) => b.errorRate - a.errorRate || b.errors - a.errors)
    .slice(0, limit);
}

/** The fastest valid test for each setup, shortest setups first. */
export function personalBests(
  tests: readonly SessionRecord[],
): SessionRecord[] {
  const bests = new Map<string, SessionRecord>();

  // Oldest first, so a tie keeps the date the speed was first reached.
  for (const test of [...tests].reverse()) {
    if (!test.valid) continue;
    const key = configKey(test);
    const best = bests.get(key);
    if (!best || test.wpm > best.wpm) bests.set(key, test);
  }

  return [...bests.values()].sort((a, b) =>
    describeSetup(a).localeCompare(describeSetup(b), "en", { numeric: true }),
  );
}

export function describeSetup({
  mode,
  wordList,
  punctuation,
  numbers,
}: SessionRecord): string {
  return [
    mode.kind === "time" ? `Time ${mode.seconds}s` : `Words ${mode.count}`,
    wordList === "common200" ? "Top 200" : "Top 1000",
    punctuation && "punctuation",
    numbers && "numbers",
  ]
    .filter(Boolean)
    .join(" · ");
}

export function formatTimeTyped(ms: number): string {
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds}s`;

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

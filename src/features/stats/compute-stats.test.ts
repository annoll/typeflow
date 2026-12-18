import { describe, expect, it } from "vitest";
import type { SessionRecord } from "@/lib/db/session-repository";
import {
  accuracyDomain,
  describeSetup,
  formatTimeTyped,
  hasKeyData,
  personalBests,
  summarizeTests,
  testsFor,
  trendPoints,
  weakKeys,
  wpmDomain,
} from "./compute-stats";

const make = (changes: Partial<SessionRecord> = {}): SessionRecord => ({
  id: "a",
  schemaVersion: 1,
  createdAt: "2026-12-17T00:00:00.000Z",
  kind: "test",
  mode: { kind: "time", seconds: 30 },
  wordList: "common200",
  punctuation: false,
  numbers: false,
  input: "physical",
  durationMs: 30_000,
  wpm: 60,
  rawWpm: 65,
  accuracy: 90,
  consistency: 80,
  chars: { correct: 0, incorrect: 0, extra: 0, missed: 0 },
  samples: [],
  keyStats: {},
  valid: true,
  ...changes,
});

describe("testsFor", () => {
  it("keeps tests of one input type", () => {
    const records = [
      make({ id: "keep" }),
      make({ input: "touch" }),
      make({ kind: "drill" }),
    ];

    expect(testsFor(records, "physical").map((r) => r.id)).toEqual(["keep"]);
  });
});

describe("summarizeTests", () => {
  it("counts invalid tests as activity only", () => {
    const tests = [
      make({ wpm: 50, accuracy: 90 }),
      make({ wpm: 70, accuracy: 100 }),
      make({ wpm: 200, accuracy: 10, valid: false }),
    ];

    expect(summarizeTests(tests)).toEqual({
      completed: 3,
      timeMs: 90_000,
      averageWpm: 60,
      bestWpm: 70,
      averageAccuracy: 95,
    });
  });

  it("has no speed without a valid test", () => {
    expect(summarizeTests([])).toMatchObject({
      completed: 0,
      averageWpm: null,
      bestWpm: null,
      averageAccuracy: null,
    });
  });
});

describe("trendPoints", () => {
  it("takes the 50 newest valid tests, oldest first", () => {
    // Newest first: WPM 100 is the latest test.
    const tests = Array.from({ length: 60 }, (_, i) => make({ wpm: 100 - i }));
    const points = trendPoints([make({ valid: false }), ...tests]);

    expect(points).toHaveLength(50);
    expect(points[0]?.wpm).toBe(51);
    expect(points.at(-1)?.wpm).toBe(100);
  });
});

describe("weakKeys", () => {
  const stats = (attempts: number, errors: number) => ({ attempts, errors });

  it("adds up sessions and ranks by error rate", () => {
    const records = [
      make({ keyStats: { p: stats(10, 2), e: stats(100, 5) } }),
      make({
        kind: "drill",
        keyStats: { p: stats(10, 1), q: stats(19, 19), a: stats(50, 0) },
      }),
      make({ valid: false, keyStats: { e: stats(100, 100) } }),
      make({ input: "touch", keyStats: { e: stats(100, 100) } }),
    ];

    // q has too few attempts and a has no errors.
    expect(weakKeys(records, "physical")).toEqual([
      { key: "p", attempts: 20, errors: 3, errorRate: 15 },
      { key: "e", attempts: 100, errors: 5, errorRate: 5 },
    ]);
  });

  it("looks only at the 50 newest sessions", () => {
    const clean = Array.from({ length: 50 }, () => make());
    const old = make({ keyStats: { z: stats(30, 30) } });

    expect(weakKeys([...clean, old], "physical")).toEqual([]);
  });
});

describe("personalBests", () => {
  it("keeps the fastest valid test per setup, shortest first", () => {
    const long = { mode: { kind: "time", seconds: 120 } } as const;
    const bests = personalBests([
      make({ id: "tie-later", wpm: 70 }),
      make({ id: "tie-first", wpm: 70 }),
      make({ id: "long", ...long }),
      make({ id: "invalid", wpm: 300, valid: false }),
    ]);

    expect(bests.map((r) => r.id)).toEqual(["tie-first", "long"]);
  });
});

describe("labels", () => {
  it("describes a setup", () => {
    expect(describeSetup(make({ numbers: true }))).toBe(
      "Time 30s · Top 200 · numbers",
    );
  });

  it("formats time typed", () => {
    expect(formatTimeTyped(45_000)).toBe("45s");
    expect(formatTimeTyped(32 * 60_000)).toBe("32m");
    expect(formatTimeTyped(65 * 60_000)).toBe("1h 5m");
  });
});

describe("chart domains", () => {
  it("rounds WPM bounds outward", () => {
    expect(wpmDomain([53, 72])).toEqual([50, 90]);
    expect(wpmDomain([60, 60])).toEqual([60, 80]);
  });

  it("keeps accuracy from 90 or lower up to 100", () => {
    expect(accuracyDomain([97, 99])).toEqual([90, 100]);
    expect(accuracyDomain([74, 99])).toEqual([70, 100]);
  });
});

describe("hasKeyData", () => {
  it("needs one key with enough attempts", () => {
    const few = make({ keyStats: { a: { attempts: 19, errors: 0 } } });
    const more = make({ keyStats: { a: { attempts: 1, errors: 0 } } });

    expect(hasKeyData([few], "physical")).toBe(false);
    expect(hasKeyData([few, more], "physical")).toBe(true);
  });
});

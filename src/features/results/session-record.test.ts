import { describe, expect, it } from "vitest";
import type { TestResult } from "@/features/typing/engine/types";
import { DEFAULT_PREFERENCES } from "@/lib/preferences";
import { findBest, isNewBest } from "./personal-best";
import { createSessionRecord } from "./session-record";

const result: TestResult = {
  wpm: 60,
  rawWpm: 65,
  accuracy: 95,
  consistency: 80,
  chars: { correct: 150, incorrect: 3, extra: 1, missed: 0 },
  durationMs: 30_000,
  samples: [],
  keyStats: {},
  invalidReasons: [],
};

const make = (id: string, changes: Partial<TestResult> = {}) =>
  createSessionRecord({
    result: { ...result, ...changes },
    mode: { kind: "time", seconds: 30 },
    preferences: DEFAULT_PREFERENCES,
    input: "physical",
    id,
    createdAt: "2026-12-17T00:00:00.000Z",
  });

describe("createSessionRecord", () => {
  it("marks a result with a problem as invalid", () => {
    expect(make("a").valid).toBe(true);
    expect(make("a", { invalidReasons: ["paused"] }).valid).toBe(false);
  });
});

describe("personal bests", () => {
  const history = [
    make("slow", { wpm: 50 }),
    make("fast", { wpm: 70 }),
    make("invalid", { wpm: 200, invalidReasons: ["idle"] }),
    { ...make("touch", { wpm: 90 }), input: "touch" as const },
  ];

  it("compares only valid tests with the same setup", () => {
    expect(findBest(history, make("new"))?.id).toBe("fast");
  });

  it("needs a higher WPM than the current best", () => {
    expect(isNewBest(history, make("new", { wpm: 70 }))).toBe(false);
    expect(isNewBest(history, make("new", { wpm: 71 }))).toBe(true);
  });

  it("ignores the first test of a setup and invalid results", () => {
    expect(isNewBest([], make("new"))).toBe(false);
    const invalid = make("new", { wpm: 100, invalidReasons: ["paused"] });
    expect(isNewBest(history, invalid)).toBe(false);
  });
});

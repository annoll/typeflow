import { describe, expect, it } from "vitest";
import type { TestResult } from "@/features/typing/engine/types";
import { describeSamples, formatResult, mostMissed } from "./summarize";

describe("mostMissed", () => {
  it("ranks by errors, then by error rate, and skips clean keys", () => {
    const keyStats = {
      a: { attempts: 20, errors: 0 },
      e: { attempts: 30, errors: 3 },
      r: { attempts: 5, errors: 2 },
      t: { attempts: 10, errors: 2 },
      y: { attempts: 4, errors: 1 },
    };

    expect(mostMissed(keyStats)).toEqual(["e", "r", "t"]);
  });

  it("is empty when nothing was missed", () => {
    expect(mostMissed({ a: { attempts: 3, errors: 0 } })).toEqual([]);
  });
});

describe("formatResult", () => {
  it("rounds only for display", () => {
    const result: TestResult = {
      wpm: 71.6,
      rawWpm: 74.4,
      accuracy: 99.6,
      consistency: 80.5,
      chars: { correct: 150, incorrect: 1, extra: 2, missed: 3 },
      durationMs: 29_980,
      samples: [],
      keyStats: {},
      invalidReasons: [],
    };

    expect(formatResult(result)).toEqual({
      wpm: "72",
      accuracy: "99%",
      rawWpm: "74",
      consistency: "81%",
      chars: "150/1/2/3",
      time: "30s",
    });
  });
});

describe("describeSamples", () => {
  it("states the range and length", () => {
    const samples = [
      { second: 1, rawWpm: 48, errors: 0 },
      { second: 2, rawWpm: 72, errors: 1 },
    ];

    expect(describeSamples(samples)).toBe(
      "Raw WPM for each of 2 seconds, from a low of 48 to a high of 72.",
    );
  });
});

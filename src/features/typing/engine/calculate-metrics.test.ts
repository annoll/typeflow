import { describe, expect, it } from "vitest";
import {
  calculateAccuracy,
  calculateConsistency,
  calculateRawWpm,
  calculateWpm,
  countCharacters,
  countWpmChars,
} from "./calculate-metrics";

const words = ["the", "quick", "fox"];

describe("countWpmChars", () => {
  it("counts correct words with their spaces and the current prefix", () => {
    // "the " (4) + "quick " (6) + "fo" (2)
    const progress = { words, typed: ["the", "quick", "fo"], currentIndex: 2 };
    expect(countWpmChars(progress)).toBe(12);
  });

  it("ignores a submitted word that has an error", () => {
    // "the " (4) + "quack" (0)
    const progress = { words, typed: ["the", "quack", ""], currentIndex: 2 };
    expect(countWpmChars(progress)).toBe(4);
  });

  it("counts only the matching start of the unfinished word", () => {
    const progress = { words, typed: ["thx"], currentIndex: 0 };
    expect(countWpmChars(progress)).toBe(2);
  });

  it("adds no space after a final word that was not submitted", () => {
    const progress = { words, typed: ["the", "quick", "fox"], currentIndex: 2 };
    expect(countWpmChars(progress)).toBe(13);
  });
});

describe("countCharacters", () => {
  it("separates correct, incorrect, extra and missed", () => {
    // "thee": 3 correct, 1 extra. "qa": 1 correct, 1 incorrect, 3 missed.
    const progress = { words, typed: ["thee", "qa", ""], currentIndex: 2 };
    expect(countCharacters(progress)).toEqual({
      correct: 4,
      incorrect: 1,
      extra: 1,
      missed: 3,
    });
  });

  it("does not count untyped letters of the current word as missed", () => {
    const progress = { words, typed: ["t"], currentIndex: 0 };
    expect(countCharacters(progress).missed).toBe(0);
  });
});

describe("speed", () => {
  it("calculates WPM", () => {
    // 10 chars = 2 words, in half a minute = 4 WPM
    const progress = { words, typed: ["the", "quick", ""], currentIndex: 2 };
    expect(calculateWpm(progress, 30_000)).toBe(4);
  });

  it("calculates raw WPM", () => {
    // 150 chars = 30 words per minute
    expect(calculateRawWpm(150, 60_000)).toBe(30);
  });

  it("returns 0 when no time has passed", () => {
    expect(calculateRawWpm(10, 0)).toBe(0);
  });
});

describe("calculateAccuracy", () => {
  it("returns the percentage of correct keystrokes", () => {
    expect(calculateAccuracy(45, 50)).toBe(90);
  });

  it("returns 0 with no keystrokes", () => {
    expect(calculateAccuracy(0, 0)).toBe(0);
  });
});

describe("calculateConsistency", () => {
  it("is 100 for a steady speed", () => {
    expect(calculateConsistency([60, 60, 60])).toBe(100);
  });

  it("drops as speed varies", () => {
    // mean 60, standard deviation 12
    expect(calculateConsistency([48, 72])).toBeCloseTo(80);
  });

  it("never goes below 0", () => {
    expect(calculateConsistency([0, 0, 0, 100])).toBe(0);
  });

  it("returns 0 without usable samples", () => {
    expect(calculateConsistency([])).toBe(0);
    expect(calculateConsistency([0, 0])).toBe(0);
  });
});

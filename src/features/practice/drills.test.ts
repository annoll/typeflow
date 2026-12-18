import { describe, expect, it } from "vitest";
import {
  DRILL_LENGTH,
  generateRowDrill,
  generateWeakKeyDrill,
  ROW_LETTERS,
} from "./drills";

/** Cycles through fixed numbers, so tests are repeatable. */
function sequence(...values: number[]) {
  let index = 0;
  return () => values[index++ % values.length] ?? 0;
}

const noBackToBack = (words: string[]) =>
  words.every((word, i) => word !== words[i - 1]);

describe("generateRowDrill", () => {
  it.each(["home", "top", "bottom"] as const)(
    "%s drills use only that row's letters",
    (row) => {
      const words = generateRowDrill(row);
      const allowed = new RegExp(`^[${ROW_LETTERS[row]}]{2,6}$`);

      expect(words).toHaveLength(DRILL_LENGTH);
      expect(words.every((word) => allowed.test(word))).toBe(true);
      expect(noBackToBack(words)).toBe(true);
    },
  );

  it("uses real words for the all-rows drill", () => {
    const words = generateRowDrill("all", 40);

    expect(words).toHaveLength(40);
    expect(words.every((word) => /^[a-zI]+$/.test(word))).toBe(true);
    expect(noBackToBack(words)).toBe(true);
  });

  it("keeps going when the random source repeats itself", () => {
    const words = generateRowDrill("home", 5, sequence(0.1, 0.1, 0.1, 0.9));

    expect(words).toHaveLength(5);
    expect(noBackToBack(words)).toBe(true);
  });
});

describe("generateWeakKeyDrill", () => {
  it("only uses words that contain a weak key", () => {
    const words = generateWeakKeyDrill(["q", "Z"]);

    expect(words).toHaveLength(DRILL_LENGTH);
    expect(words.every((word) => /[qz]/.test(word))).toBe(true);
    expect(noBackToBack(words)).toBe(true);
  });

  it("prefers words with more weak keys", () => {
    const words = generateWeakKeyDrill(["t", "h", "e"], 200);

    // "the" has all three; any word with just one is less likely to rank.
    expect(words).toContain("the");
  });

  it("returns nothing when no word fits, such as punctuation keys", () => {
    expect(generateWeakKeyDrill([",", "7"])).toEqual([]);
    expect(generateWeakKeyDrill([])).toEqual([]);
  });
});

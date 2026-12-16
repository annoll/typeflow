import { describe, expect, it } from "vitest";
import { COMMON_1000 } from "@/data/words/common-1000";
import { COMMON_200 } from "@/data/words/common-200";
import { generateWords } from "./generate-words";

/** Returns the given values in order, then repeats them. */
function sequence(...values: number[]) {
  let index = 0;
  return () => values[index++ % values.length] ?? 0;
}

const list = ["cat", "dog", "I"];

describe("word lists", () => {
  it.each([
    [200, COMMON_200],
    [1000, COMMON_1000],
  ])("has %i unique, typable words", (size, words) => {
    expect(words).toHaveLength(size);
    expect(new Set(words).size).toBe(size);
    expect(words.every((word) => /^([a-z]{2,12}|a|I)$/.test(word))).toBe(true);
  });
});

describe("generateWords", () => {
  it("returns the requested number of words", () => {
    expect(generateWords({ list, count: 25 })).toHaveLength(25);
  });

  it("never repeats a word back to back", () => {
    const words = generateWords({ list, count: 500 });
    expect(words.some((word, i) => word === words[i - 1])).toBe(false);
  });

  it("does not repeat the previous word across batches", () => {
    const words = generateWords({
      list,
      count: 1,
      previous: "cat",
      random: () => 0,
    });
    expect(words).toEqual(["dog"]);
  });

  it("uses only list words when options are off", () => {
    const words = generateWords({ list, count: 100 });
    expect(words.every((word) => list.includes(word))).toBe(true);
  });

  it("creates numbers of up to 4 digits", () => {
    // number roll, digit count, value
    const words = generateWords({
      list,
      count: 1,
      numbers: true,
      random: sequence(0, 0.99, 0.5),
    });
    expect(words).toEqual(["5000"]);
  });

  it("adds punctuation and capitalizes the next sentence", () => {
    // word, punctuation roll, mark
    const words = generateWords({
      list,
      count: 2,
      punctuation: true,
      random: sequence(0, 0, 0),
    });
    expect(words).toEqual(["cat.", "Dog."]);
  });

  it("capitalizes after the previous batch ended a sentence", () => {
    const [word] = generateWords({
      list,
      count: 1,
      punctuation: true,
      previous: "I?",
      random: () => 0.5,
    });
    expect(word).toBe("Dog");
  });
});

import { COMMON_1000 } from "@/data/words/common-1000";

export const ROW_LETTERS = {
  home: "asdfghjkl",
  top: "qwertyuiop",
  bottom: "zxcvbnm",
} as const;

export type RowDrill = keyof typeof ROW_LETTERS | "all";

export const DRILL_LENGTH = 25;
const MIN_CHUNK = 2;
const MAX_CHUNK = 6;
/** Weak-key drills draw from the words that use those keys the most. */
const WEAK_POOL_SIZE = 40;

type Random = () => number;

function pick<T>(items: readonly T[], random: Random): T {
  const item = items[Math.floor(random() * items.length)];
  if (item === undefined) throw new Error("Cannot pick from an empty list");
  return item;
}

/** Fills `count` slots from `choices`, never repeating a word back to back. */
function fill(
  choices: readonly string[],
  count: number,
  random: Random,
): string[] {
  const words: string[] = [];
  while (words.length < count) {
    const word = pick(choices, random);
    if (word !== words.at(-1)) words.push(word);
  }
  return words;
}

/**
 * Letter groups like "sdfa". Few real words use only one row, so the rows
 * practice finger positions rather than spelling.
 */
function letterGroup(letters: string, random: Random): string {
  const length = MIN_CHUNK + Math.floor(random() * (MAX_CHUNK - MIN_CHUNK + 1));
  return Array.from({ length }, () => pick([...letters], random)).join("");
}

export function generateRowDrill(
  row: RowDrill,
  count = DRILL_LENGTH,
  random: Random = Math.random,
): string[] {
  if (row === "all") return fill(COMMON_1000, count, random);

  const words: string[] = [];
  while (words.length < count) {
    const word = letterGroup(ROW_LETTERS[row], random);
    if (word !== words.at(-1)) words.push(word);
  }
  return words;
}

/**
 * Real words that contain the given keys. Returns an empty list when fewer
 * than two words qualify, so the caller can offer a normal drill instead.
 */
export function generateWeakKeyDrill(
  keys: readonly string[],
  count = DRILL_LENGTH,
  random: Random = Math.random,
): string[] {
  const weak = new Set(
    keys.map((key) => key.toLowerCase()).filter((key) => /^[a-z]$/.test(key)),
  );
  const score = (word: string) =>
    [...word].filter((char) => weak.has(char)).length;

  const pool = COMMON_1000.map((word) => ({ word, score: score(word) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, WEAK_POOL_SIZE)
    .map((item) => item.word);

  return pool.length < 2 ? [] : fill(pool, count, random);
}

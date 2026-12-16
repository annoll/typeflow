import { MAX_NUMBER_DIGITS, NUMBER_RATE, PUNCTUATION_RATE } from "./constants";

const PUNCTUATION = [".", ",", "?"] as const;

type GenerateOptions = {
  list: readonly string[];
  count: number;
  punctuation?: boolean;
  numbers?: boolean;
  /** Last word already on screen, when adding more words. */
  previous?: string;
  /** Returns a number from 0 up to, but not including, 1. */
  random?: () => number;
};

function pick<T>(items: readonly T[], random: () => number): T {
  const item = items[Math.floor(random() * items.length)];
  if (item === undefined) throw new Error("Cannot pick from an empty list");
  return item;
}

const toBase = (word: string) => word.replace(/[.,?]$/, "").toLowerCase();

export function generateWords({
  list,
  count,
  punctuation = false,
  numbers = false,
  previous = "",
  random = Math.random,
}: GenerateOptions): string[] {
  const words: string[] = [];
  let last = previous;

  while (words.length < count) {
    let word: string;

    if (numbers && random() < NUMBER_RATE) {
      const digits = 1 + Math.floor(random() * MAX_NUMBER_DIGITS);
      word = String(Math.floor(random() * 10 ** digits));
    } else {
      const lastBase = toBase(last);
      const choices = list.filter((item) => item.toLowerCase() !== lastBase);
      word = pick(choices, random);
    }

    if (toBase(word) === toBase(last)) continue;

    if (punctuation) {
      if (/[.?]$/.test(last)) {
        word = word.charAt(0).toUpperCase() + word.slice(1);
      }
      if (random() < PUNCTUATION_RATE) word += pick(PUNCTUATION, random);
    }

    words.push(word);
    last = word;
  }

  return words;
}

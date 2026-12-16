import { CHARS_PER_WORD, MS_PER_MINUTE } from "./constants";
import type { CharacterCounts, TextProgress } from "./types";

/*
 * Definitions: docs/PRODUCT_REQUIREMENTS.md §8.
 * Values are unrounded. Round only when displaying.
 */

/** Characters that count toward WPM. */
export function countWpmChars({
  words,
  typed,
  currentIndex,
}: TextProgress): number {
  return words.reduce((total, word, index) => {
    const input = typed[index];
    if (input === undefined || index > currentIndex) return total;

    if (index < currentIndex) {
      // A submitted word counts, with its space, only if fully correct.
      return input === word ? total + word.length + 1 : total;
    }

    let prefix = 0;
    while (prefix < input.length && input[prefix] === word[prefix]) prefix++;
    return total + prefix;
  }, 0);
}

export function countCharacters({
  words,
  typed,
  currentIndex,
}: TextProgress): CharacterCounts {
  const counts = { correct: 0, incorrect: 0, extra: 0, missed: 0 };

  words.forEach((word, index) => {
    const input = typed[index];
    if (input === undefined || index > currentIndex) return;

    for (let i = 0; i < input.length; i++) {
      if (i >= word.length) counts.extra++;
      else if (input[i] === word[i]) counts.correct++;
      else counts.incorrect++;
    }

    if (index < currentIndex) {
      counts.missed += Math.max(0, word.length - input.length);
    }
  });

  return counts;
}

function toWpm(chars: number, durationMs: number): number {
  if (durationMs <= 0) return 0;
  return chars / CHARS_PER_WORD / (durationMs / MS_PER_MINUTE);
}

export function calculateWpm(
  progress: TextProgress,
  durationMs: number,
): number {
  return toWpm(countWpmChars(progress), durationMs);
}

/** `typedChars`: every character keystroke including spaces, not Backspace. */
export function calculateRawWpm(
  typedChars: number,
  durationMs: number,
): number {
  return toWpm(typedChars, durationMs);
}

export function calculateAccuracy(
  correctKeystrokes: number,
  totalKeystrokes: number,
): number {
  if (totalKeystrokes === 0) return 0;
  return (correctKeystrokes / totalKeystrokes) * 100;
}

/** `samples`: raw WPM for each second of the test. */
export function calculateConsistency(samples: readonly number[]): number {
  if (samples.length === 0) return 0;

  const mean = samples.reduce((sum, value) => sum + value, 0) / samples.length;
  if (mean === 0) return 0;

  const variance =
    samples.reduce((sum, value) => sum + (value - mean) ** 2, 0) /
    samples.length;

  return Math.max(0, 1 - Math.sqrt(variance) / mean) * 100;
}

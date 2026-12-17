export const TIME_OPTIONS = [15, 30, 60, 120] as const;
export const WORD_OPTIONS = [10, 25, 50, 100] as const;
export const WORD_LISTS = ["common200", "common1000"] as const;
export const KEYBOARD_MODES = ["off", "glow", "guide"] as const;

export type Preferences = {
  mode: "time" | "words";
  seconds: (typeof TIME_OPTIONS)[number];
  count: (typeof WORD_OPTIONS)[number];
  wordList: (typeof WORD_LISTS)[number];
  punctuation: boolean;
  numbers: boolean;
  /** On-screen keyboard. Practice drills will save their own. */
  testKeyboard: (typeof KEYBOARD_MODES)[number];
};

/** Changing any of these starts a new test. */
export type TestPreferences = Omit<Preferences, "testKeyboard">;

export const DEFAULT_PREFERENCES: Preferences = {
  mode: "time",
  seconds: 30,
  count: 25,
  wordList: "common200",
  punctuation: false,
  numbers: false,
  testKeyboard: "off",
};

function oneOf<T>(options: readonly T[], value: unknown, fallback: T): T {
  return options.includes(value as T) ? (value as T) : fallback;
}

/** Stored data can be old or edited by hand, so check every field. */
export function parsePreferences(data: unknown): Preferences {
  const saved = (
    typeof data === "object" && data !== null ? data : {}
  ) as Record<string, unknown>;
  const fallback = DEFAULT_PREFERENCES;
  const flag = (value: unknown) => (typeof value === "boolean" ? value : false);

  return {
    mode: oneOf(["time", "words"] as const, saved.mode, fallback.mode),
    seconds: oneOf(TIME_OPTIONS, saved.seconds, fallback.seconds),
    count: oneOf(WORD_OPTIONS, saved.count, fallback.count),
    wordList: oneOf(WORD_LISTS, saved.wordList, fallback.wordList),
    punctuation: flag(saved.punctuation),
    numbers: flag(saved.numbers),
    testKeyboard: oneOf(
      KEYBOARD_MODES,
      saved.testKeyboard,
      fallback.testKeyboard,
    ),
  };
}

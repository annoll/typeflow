export type TestStatus = "ready" | "running" | "paused" | "finished";

export type TestMode =
  | { kind: "time"; seconds: 15 | 30 | 60 | 120 }
  | { kind: "words"; count: 10 | 25 | 50 | 100 };

export type TextProgress = {
  /** Target words. */
  words: readonly string[];
  /** What was typed for each word reached so far. */
  typed: readonly string[];
  /** Index of the word being typed. Earlier words were submitted. */
  currentIndex: number;
};

export type CharacterCounts = {
  correct: number;
  incorrect: number;
  extra: number;
  missed: number;
};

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

export type KeyStat = { attempts: number; errors: number };

export type SecondSample = { second: number; rawWpm: number; errors: number };

export type InvalidReason = "low-accuracy" | "idle" | "paused";

export type TestState = TextProgress & {
  status: TestStatus;
  mode: TestMode;
  /** Active time before the current running segment. */
  elapsedMs: number;
  /** Timestamp when the current running segment began. */
  segmentStartedAt: number | null;
  /** Active time at the latest input. */
  lastInputMs: number;
  /** Character keystrokes including spaces. Backspace is not counted. */
  totalKeystrokes: number;
  correctKeystrokes: number;
  samples: readonly SecondSample[];
  /** Totals already assigned to samples. */
  sampled: { keystrokes: number; errors: number };
  keyStats: Readonly<Record<string, KeyStat>>;
  wasPaused: boolean;
  wasIdle: boolean;
};

/** `at` is a millisecond timestamp, for example `performance.now()`. */
export type TestAction =
  | { type: "type"; char: string; at: number }
  | { type: "delete"; unit: "char" | "word"; at: number }
  | { type: "tick"; at: number }
  | { type: "pause"; at: number }
  | { type: "resume"; at: number }
  | { type: "append-words"; words: readonly string[] }
  | { type: "restart"; mode: TestMode; words: readonly string[] };

export type TestResult = {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  chars: CharacterCounts;
  durationMs: number;
  samples: readonly SecondSample[];
  keyStats: Readonly<Record<string, KeyStat>>;
  invalidReasons: readonly InvalidReason[];
};

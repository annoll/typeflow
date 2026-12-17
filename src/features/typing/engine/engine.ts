import {
  calculateAccuracy,
  calculateConsistency,
  calculateRawWpm,
  calculateWpm,
  countCharacters,
} from "./calculate-metrics";
import {
  CHARS_PER_WORD,
  IDLE_LIMIT_MS,
  MAX_EXTRA_CHARS,
  MIN_VALID_ACCURACY,
  MS_PER_MINUTE,
} from "./constants";
import type {
  InvalidReason,
  TestAction,
  TestMode,
  TestResult,
  TestState,
} from "./types";

export function createTest(
  mode: TestMode,
  words: readonly string[],
): TestState {
  return {
    status: "ready",
    mode,
    words,
    typed: [""],
    currentIndex: 0,
    elapsedMs: 0,
    segmentStartedAt: null,
    lastInputMs: 0,
    totalKeystrokes: 0,
    correctKeystrokes: 0,
    samples: [],
    sampled: { keystrokes: 0, errors: 0 },
    keyStats: {},
    wasPaused: false,
    wasIdle: false,
  };
}

/** A space is right only when the whole word matches. */
export function isCorrectChar(input: string, word: string, char: string) {
  return char === " " ? input === word : char === word[input.length];
}

export function getElapsedMs(state: TestState, at: number): number {
  if (state.segmentStartedAt === null) return state.elapsedMs;
  return state.elapsedMs + Math.max(0, at - state.segmentStartedAt);
}

/** Records finished seconds and idle gaps, and ends a timed test. */
function advance(state: TestState, at: number): TestState {
  if (state.status !== "running") return state;

  const limitMs =
    state.mode.kind === "time" ? state.mode.seconds * 1000 : Infinity;
  const elapsed = Math.min(getElapsedMs(state, at), limitMs);

  const samples = [...state.samples];
  let { sampled } = state;
  while (elapsed >= (samples.length + 1) * 1000) {
    const errors = state.totalKeystrokes - state.correctKeystrokes;
    samples.push({
      second: samples.length + 1,
      rawWpm:
        (state.totalKeystrokes - sampled.keystrokes) *
        (MS_PER_MINUTE / 1000 / CHARS_PER_WORD),
      errors: errors - sampled.errors,
    });
    sampled = { keystrokes: state.totalKeystrokes, errors };
  }

  const wasIdle = state.wasIdle || elapsed - state.lastInputMs > IDLE_LIMIT_MS;
  const next = { ...state, samples, sampled, wasIdle };

  return elapsed >= limitMs ? stop(next, "finished", limitMs) : next;
}

function stop(
  state: TestState,
  status: "paused" | "finished",
  elapsedMs: number,
): TestState {
  return { ...state, status, elapsedMs, segmentStartedAt: null };
}

function typeChar(state: TestState, char: string, at: number): TestState {
  if (state.status === "paused" || state.status === "finished") return state;

  const { currentIndex, mode } = state;
  const word = state.words[currentIndex] ?? "";
  const input = state.typed[currentIndex] ?? "";
  const isSpace = char === " ";
  const isLastWord = currentIndex === state.words.length - 1;

  if (isSpace && input === "") return state;
  // A timed test waits for more words instead of ending.
  if (isSpace && isLastWord && mode.kind === "time") return state;
  if (!isSpace && input.length >= word.length + MAX_EXTRA_CHARS) return state;

  const current: TestState =
    state.status === "ready"
      ? { ...state, status: "running", segmentStartedAt: at }
      : advance(state, at);
  if (current.status === "finished") return current;

  const expected = isSpace ? undefined : word[input.length];
  const isCorrect = isCorrectChar(input, word, char);
  const elapsed = getElapsedMs(current, at);
  const next: TestState = {
    ...current,
    lastInputMs: elapsed,
    totalKeystrokes: current.totalKeystrokes + 1,
    correctKeystrokes: current.correctKeystrokes + (isCorrect ? 1 : 0),
  };

  if (isSpace) {
    const moved = { ...next, currentIndex: currentIndex + 1 };
    return isLastWord
      ? stop(moved, "finished", elapsed)
      : { ...moved, typed: [...next.typed, ""] };
  }

  const typed = next.typed.with(currentIndex, input + char);
  let { keyStats } = next;
  if (expected !== undefined) {
    const key = expected.toLowerCase();
    const stat = keyStats[key] ?? { attempts: 0, errors: 0 };
    keyStats = {
      ...keyStats,
      [key]: {
        attempts: stat.attempts + 1,
        errors: stat.errors + (isCorrect ? 0 : 1),
      },
    };
  }

  const updated = { ...next, typed, keyStats };
  const isComplete =
    mode.kind === "words" && isLastWord && input + char === word;

  return isComplete ? stop(updated, "finished", elapsed) : updated;
}

function deleteInput(
  state: TestState,
  unit: "char" | "word",
  at: number,
): TestState {
  const current = advance(state, at);
  if (current.status !== "running") return current;

  const { currentIndex } = current;
  const input = current.typed[currentIndex] ?? "";
  const next = { ...current, lastInputMs: getElapsedMs(current, at) };

  if (input !== "") {
    const value = unit === "word" ? "" : input.slice(0, -1);
    return { ...next, typed: next.typed.with(currentIndex, value) };
  }

  // Going back is allowed only when the previous word has an error.
  const previous = currentIndex - 1;
  if (previous < 0 || next.typed[previous] === next.words[previous]) {
    return next;
  }

  const typed = next.typed.slice(0, currentIndex);
  return {
    ...next,
    currentIndex: previous,
    typed: unit === "word" ? typed.with(previous, "") : typed,
  };
}

export function testReducer(state: TestState, action: TestAction): TestState {
  switch (action.type) {
    case "type":
      return typeChar(state, action.char, action.at);
    case "delete":
      return deleteInput(state, action.unit, action.at);
    case "tick":
      return advance(state, action.at);
    case "pause": {
      const current = advance(state, action.at);
      if (current.status !== "running") return current;
      return stop(
        { ...current, wasPaused: true },
        "paused",
        getElapsedMs(current, action.at),
      );
    }
    case "resume":
      if (state.status !== "paused") return state;
      return {
        ...state,
        status: "running",
        segmentStartedAt: action.at,
        lastInputMs: state.elapsedMs,
      };
    case "append-words":
      return { ...state, words: [...state.words, ...action.words] };
    case "restart":
      return createTest(action.mode, action.words);
  }
}

/** Meaningful once `status` is "finished". */
export function getResult(state: TestState): TestResult {
  const durationMs = state.elapsedMs;
  const rawWpm = calculateRawWpm(state.totalKeystrokes, durationMs);
  const accuracy = calculateAccuracy(
    state.correctKeystrokes,
    state.totalKeystrokes,
  );

  const invalidReasons: InvalidReason[] = [];
  if (accuracy < MIN_VALID_ACCURACY) invalidReasons.push("low-accuracy");
  if (state.wasIdle) invalidReasons.push("idle");
  if (state.wasPaused) invalidReasons.push("paused");

  return {
    wpm: calculateWpm(state, durationMs),
    rawWpm,
    accuracy,
    // Tests shorter than one second have no samples.
    consistency: calculateConsistency(
      state.samples.length > 0
        ? state.samples.map((sample) => sample.rawWpm)
        : [rawWpm],
    ),
    chars: countCharacters(state),
    durationMs,
    samples: state.samples,
    keyStats: state.keyStats,
    invalidReasons,
  };
}

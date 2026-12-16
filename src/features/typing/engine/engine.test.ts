import { describe, expect, it } from "vitest";
import { createTest, getResult, testReducer } from "./engine";
import type { TestMode, TestState } from "./types";

const timed: TestMode = { kind: "time", seconds: 15 };
const counted: TestMode = { kind: "words", count: 10 };

/** Types `text` with one keystroke every `gap` ms, starting at `start`. */
function type(state: TestState, text: string, start = 0, gap = 100) {
  return [...text].reduce(
    (current, char, i) =>
      testReducer(current, { type: "type", char, at: start + i * gap }),
    state,
  );
}

function erase(state: TestState, at: number, unit: "char" | "word" = "char") {
  return testReducer(state, { type: "delete", unit, at });
}

describe("starting and typing", () => {
  it("starts on the first character", () => {
    const ready = createTest(timed, ["cat", "dog"]);
    expect(ready.status).toBe("ready");
    expect(type(ready, "c").status).toBe("running");
  });

  it("ignores a space on an empty word", () => {
    const ready = createTest(timed, ["cat", "dog"]);
    expect(type(ready, " ")).toBe(ready);
  });

  it("limits extra characters to 8", () => {
    const state = type(createTest(timed, ["a", "b"]), "a".repeat(20));
    expect(state.typed[0]).toHaveLength(9);
    expect(state.totalKeystrokes).toBe(9);
  });

  it("counts space as correct only after an exact word", () => {
    const right = type(createTest(timed, ["cat", "dog"]), "cat ");
    const short = type(createTest(timed, ["cat", "dog"]), "ca ");
    expect(right.correctKeystrokes).toBe(4);
    expect(short.correctKeystrokes).toBe(2);
  });

  it("tracks attempts and errors by expected key", () => {
    const state = type(createTest(timed, ["aa", "b"]), "ax");
    expect(state.keyStats).toEqual({ a: { attempts: 2, errors: 1 } });
  });

  it("does not end a timed test when words run out", () => {
    const state = type(createTest(timed, ["a"]), "a ");
    expect(state.status).toBe("running");
    const more = testReducer(state, { type: "append-words", words: ["b"] });
    expect(type(more, " ", 500).currentIndex).toBe(1);
  });
});

describe("delete", () => {
  it("returns to a previous word that has an error", () => {
    const state = erase(type(createTest(timed, ["cat", "dog"]), "cot "), 500);
    expect(state.currentIndex).toBe(0);
    expect(state.typed).toEqual(["cot"]);
  });

  it("stays put when the previous word is correct", () => {
    const state = erase(type(createTest(timed, ["cat", "dog"]), "cat "), 500);
    expect(state.currentIndex).toBe(1);
  });

  it("clears a whole word", () => {
    const start = type(createTest(timed, ["cat", "dog"]), "cot ");
    expect(erase(start, 500, "word").typed).toEqual([""]);
  });

  it("keeps corrected mistakes in accuracy", () => {
    let state = type(createTest(timed, ["cat", "dog"]), "x");
    state = type(erase(state, 100), "cat", 200);
    expect(getResult(state).accuracy).toBe(75);
  });
});

describe("finishing", () => {
  it("ends words mode when the last word is correct", () => {
    const state = type(createTest(counted, ["a", "b"]), "a b");
    expect(state.status).toBe("finished");
    expect(state.elapsedMs).toBe(200);
  });

  it("ends words mode on space after a wrong last word", () => {
    const state = type(createTest(counted, ["a", "bb"]), "a bx ");
    expect(state.status).toBe("finished");
    // Only "a " counts. The wrong last word adds nothing.
    expect(getResult(state).wpm).toBeCloseTo(2 / 5 / (400 / 60_000));
  });

  it("ends a timed test at the limit, not at the late tick", () => {
    let state = type(createTest(timed, ["cat"]), "c");
    state = testReducer(state, { type: "tick", at: 20_000 });
    expect(state.status).toBe("finished");
    expect(state.elapsedMs).toBe(15_000);
    expect(state.samples).toHaveLength(15);
  });

  it("ignores input after finishing", () => {
    const done = type(createTest(counted, ["a"]), "a");
    expect(type(done, "b", 1000)).toBe(done);
  });

  it("samples raw WPM and errors per second", () => {
    let state = type(createTest(timed, ["abcdef"]), "abx");
    state = testReducer(state, { type: "tick", at: 2000 });
    expect(state.samples).toEqual([
      { second: 1, rawWpm: 36, errors: 1 },
      { second: 2, rawWpm: 0, errors: 0 },
    ]);
  });
});

describe("validity", () => {
  it("excludes paused time and marks the result", () => {
    let state = type(createTest(counted, ["ab"]), "a");
    state = testReducer(state, { type: "pause", at: 1000 });
    expect(type(state, "b", 2000)).toBe(state);
    state = testReducer(state, { type: "resume", at: 60_000 });
    state = type(state, "b", 60_500);
    expect(state.elapsedMs).toBe(1500);
    expect(getResult(state).invalidReasons).toEqual(["paused"]);
  });

  it("marks an idle gap over 5 seconds", () => {
    const state = type(createTest(counted, ["ab"]), "ab", 0, 5001);
    expect(getResult(state).invalidReasons).toEqual(["idle"]);
  });

  it("allows a gap of exactly 5 seconds", () => {
    const state = type(createTest(counted, ["ab"]), "ab", 0, 5000);
    expect(getResult(state).invalidReasons).toEqual([]);
  });

  it("marks accuracy under 50%", () => {
    const state = type(createTest(counted, ["abc"]), "xyz ");
    expect(getResult(state).invalidReasons).toEqual(["low-accuracy"]);
  });

  it("restarts clean", () => {
    const state = testReducer(type(createTest(timed, ["a"]), "a"), {
      type: "restart",
      mode: counted,
      words: ["b"],
    });
    expect(state).toEqual(createTest(counted, ["b"]));
  });
});

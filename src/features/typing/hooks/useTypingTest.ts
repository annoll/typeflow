"use client";

import { useEffect, useReducer, useRef } from "react";
import { COMMON_1000 } from "@/data/words/common-1000";
import { COMMON_200 } from "@/data/words/common-200";
import type { TestPreferences } from "@/lib/preferences";
import { createTest, isCorrectChar, testReducer } from "../engine/engine";
import { generateWords } from "../engine/generate-words";
import type { TestMode } from "../engine/types";
import type { KeyPress } from "./useKeyFlash";
import { keysForChar } from "../keyboard/layout";
import { diffInput, SENTINEL } from "../input/diff-input";

const BATCH_SIZE = 80;
const REFILL_BELOW = 30;
const TICK_MS = 100;
const LISTS = { common200: COMMON_200, common1000: COMMON_1000 };

/** The caller remounts the test (new `key`) when preferences change. */
export function useTypingTest(preferences: TestPreferences) {
  const { wordList, punctuation, numbers, count, seconds } = preferences;
  const mode: TestMode =
    preferences.mode === "time"
      ? { kind: "time", seconds }
      : { kind: "words", count };

  const newWords = (previous?: string) =>
    generateWords({
      list: LISTS[wordList],
      count: mode.kind === "words" ? mode.count : BATCH_SIZE,
      punctuation,
      numbers,
      previous,
    });

  const [state, dispatch] = useReducer(testReducer, null, () =>
    createTest(mode, newWords()),
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const bufferRef = useRef(SENTINEL);

  useEffect(() => {
    if (state.status !== "running") return;

    const timer = window.setInterval(() => {
      dispatch({ type: "tick", at: performance.now() });
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, [state.status]);

  /** Returns the key that was pressed, for the on-screen keyboard. */
  function handleInput(value: string, inputType: string): KeyPress | null {
    const result = diffInput(bufferRef.current, value, inputType);
    bufferRef.current = result.value;

    const input = inputRef.current;
    if (input && input.value !== result.value) input.value = result.value;

    const at = performance.now();
    for (const action of result.actions) dispatch({ ...action, at });

    const wordsLeft = state.words.length - state.currentIndex;
    if (mode.kind === "time" && wordsLeft < REFILL_BELOW) {
      dispatch({
        type: "append-words",
        words: newWords(state.words.at(-1)),
      });
    }

    const last = result.actions.at(-1);
    if (!last) return null;
    if (last.type === "delete") {
      return { keys: ["backspace"], isCorrect: true };
    }
    return {
      keys: keysForChar(last.char),
      isCorrect: isCorrectChar(
        state.typed[state.currentIndex] ?? "",
        state.words[state.currentIndex] ?? "",
        last.char,
      ),
    };
  }

  function restart() {
    bufferRef.current = SENTINEL;
    const input = inputRef.current;
    if (input) {
      input.value = SENTINEL;
      input.focus({ preventScroll: true });
    }
    dispatch({ type: "restart", mode, words: newWords() });
  }

  const pause = () => dispatch({ type: "pause", at: performance.now() });
  const resume = () => dispatch({ type: "resume", at: performance.now() });

  return { state, inputRef, handleInput, restart, pause, resume };
}

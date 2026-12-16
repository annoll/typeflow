"use client";

import { useEffect, useReducer, useRef } from "react";
import { COMMON_200 } from "@/data/words/common-200";
import { createTest, testReducer } from "../engine/engine";
import { generateWords } from "../engine/generate-words";
import type { TestMode } from "../engine/types";
import { diffInput, SENTINEL } from "../input/diff-input";

const MODE: TestMode = { kind: "time", seconds: 30 };
const BATCH_SIZE = 80;
const REFILL_BELOW = 30;
const TICK_MS = 100;

const newWords = (previous?: string) =>
  generateWords({ list: COMMON_200, count: BATCH_SIZE, previous });

export function useTypingTest() {
  const [state, dispatch] = useReducer(testReducer, null, () =>
    createTest(MODE, newWords()),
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

  function handleInput(value: string, inputType: string) {
    const result = diffInput(bufferRef.current, value, inputType);
    bufferRef.current = result.value;

    const input = inputRef.current;
    if (input && input.value !== result.value) input.value = result.value;

    const at = performance.now();
    for (const action of result.actions) dispatch({ ...action, at });

    if (state.words.length - state.currentIndex < REFILL_BELOW) {
      dispatch({
        type: "append-words",
        words: newWords(state.words.at(-1)),
      });
    }
  }

  function restart() {
    bufferRef.current = SENTINEL;
    const input = inputRef.current;
    if (input) {
      input.value = SENTINEL;
      input.focus({ preventScroll: true });
    }
    dispatch({ type: "restart", mode: MODE, words: newWords() });
  }

  return { state, inputRef, handleInput, restart };
}

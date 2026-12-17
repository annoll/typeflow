"use client";

import { useEffect, useRef, useState } from "react";
import { ResultSummary } from "@/features/results/ResultSummary";
import { saveResult } from "@/features/results/save-result";
import { MAX_EXTRA_CHARS } from "../engine/constants";
import { getResult } from "../engine/engine";
import type { TestPreferences } from "@/lib/preferences";
import { usePreferences } from "@/lib/preferences-store";
import { useHideChrome } from "../hooks/useHideChrome";
import { useKeyFlash } from "../hooks/useKeyFlash";
import { useTestControls } from "../hooks/useTestControls";
import { useTypingTest } from "../hooks/useTypingTest";
import { OnScreenKeyboard } from "./OnScreenKeyboard";
import { RestartButton } from "./RestartButton";
import { TypingArea } from "./TypingArea";
import { TypingInput } from "./TypingInput";

type TestSessionProps = {
  preferences: TestPreferences;
  focusOnStart: boolean;
};

export function TestSession({ preferences, focusOnStart }: TestSessionProps) {
  const { state, inputRef, handleInput, restart, pause, resume } =
    useTypingTest(preferences);
  const [isFocused, setIsFocused] = useState(false);
  const [isCapsLockOn, setIsCapsLockOn] = useState(false);
  // A new key resets the text position for each test.
  const [testId, setTestId] = useState(0);
  const isFinished = state.status === "finished";
  const result = isFinished ? getResult(state) : null;
  const word = state.words[state.currentIndex] ?? "";
  // Read here, not passed in, so switching it doesn't restart the test.
  const keyboardMode = usePreferences((store) => store.testKeyboard);
  const [press, flash] = useKeyFlash();
  const typedWord = state.typed[state.currentIndex] ?? "";
  const nextChar = word[typedWord.length] ?? " ";

  function restartTest() {
    setTestId((id) => id + 1);
    restart();
  }

  // Keyed by test, because effects run again when you return to this page.
  const savedTestRef = useRef<number | null>(null);
  useEffect(() => {
    if (state.status !== "finished" || savedTestRef.current === testId) return;
    savedTestRef.current = testId;

    saveResult(getResult(state), state.mode, preferences).catch((error) => {
      console.warn("Couldn't save this result.", error);
    });
  }, [state, testId, preferences]);

  useHideChrome(state.status === "running");
  useTestControls(inputRef, restartTest);

  // Focus on desktop only. Phones open the keyboard on tap.
  useEffect(() => {
    if (focusOnStart && window.matchMedia("(pointer: fine)").matches) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [focusOnStart, inputRef]);

  // The engine adds one sample for every finished second.
  const progress =
    state.mode.kind === "time"
      ? {
          label: "Seconds left",
          value: state.mode.seconds - state.samples.length,
        }
      : { label: "Words", value: `${state.currentIndex}/${state.mode.count}` };

  const isKeyboardShown = keyboardMode !== "off";

  return (
    <div
      className={`flex flex-col gap-6 ${isKeyboardShown ? "[@media(max-height:760px)]:gap-3" : ""}`}
    >
      {/* Always mounted, so screen readers hear each change. */}
      <p role="status" className="sr-only">
        {result
          ? `Test finished. ${Math.round(result.wpm)} words per minute, ${Math.floor(result.accuracy)}% accuracy.`
          : state.status === "running"
            ? "Test started."
            : ""}
      </p>

      {result ? (
        <ResultSummary result={result} />
      ) : (
        <p>
          <span className="block text-caption font-medium text-text-muted">
            {progress.label}
          </span>
          <span className="font-mono text-h1 font-semibold tabular-nums">
            {progress.value}
          </span>
        </p>
      )}

      {isCapsLockOn && !isFinished && (
        <p role="status" className="text-small text-warning">
          Caps Lock is on
        </p>
      )}

      <div
        className="relative cursor-text"
        // Clicking the words must not take focus away from the input.
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => inputRef.current?.focus({ preventScroll: true })}
      >
        <TypingInput
          ref={inputRef}
          maxLength={word.length + MAX_EXTRA_CHARS + 1}
          onInput={(value, inputType) => {
            const pressed = handleInput(value, inputType);
            if (pressed) flash(pressed);
          }}
          onCapsLockChange={setIsCapsLockOn}
          onFocusChange={(focused) => {
            setIsFocused(focused);
            if (focused) resume();
            else pause();
          }}
        />
        {/* The input stays mounted and visible so Restart can focus it. */}
        <div
          hidden={isFinished}
          className={isFocused ? undefined : "opacity-30"}
        >
          <TypingArea
            key={testId}
            isRunning={state.status === "running"}
            words={state.words}
            typed={state.typed}
            currentIndex={state.currentIndex}
          />
        </div>
        {!isFocused && !isFinished && (
          <p className="absolute inset-0 flex items-center justify-center text-body font-medium">
            <span className="rounded-md bg-bg px-3 py-1">
              {state.status === "paused"
                ? "Click or tap to resume"
                : "Click or tap to start typing"}
            </span>
          </p>
        )}
      </div>

      <div className="flex flex-col items-center gap-2">
        <RestartButton
          key={String(isFinished)}
          isResult={isFinished}
          onClick={restartTest}
        />
        <p
          className={`text-small text-text-muted pointer-coarse:hidden ${isKeyboardShown ? "[@media(max-height:760px)]:hidden" : ""}`}
        >
          {isFinished ? "Enter for next test" : "Esc to restart"}
        </p>
      </div>

      {keyboardMode !== "off" && !isFinished && (
        <OnScreenKeyboard
          press={press}
          nextChar={keyboardMode === "guide" ? nextChar : undefined}
        />
      )}
    </div>
  );
}

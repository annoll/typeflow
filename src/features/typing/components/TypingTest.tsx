"use client";

import { useEffect, useState } from "react";
import { MAX_EXTRA_CHARS } from "../engine/constants";
import { getResult } from "../engine/engine";
import { useTypingTest } from "../hooks/useTypingTest";
import { TypingArea } from "./TypingArea";
import { TypingInput } from "./TypingInput";

/** Stops a trailing tap or key from restarting right after the test ends. */
const RESTART_DELAY_MS = 500;

function RestartButton({
  delay,
  onClick,
}: {
  delay: number;
  onClick: () => void;
}) {
  const [isReady, setIsReady] = useState(delay === 0);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsReady(true), delay);
    return () => window.clearTimeout(timer);
  }, [delay]);

  return (
    <button
      type="button"
      disabled={!isReady}
      onClick={onClick}
      className="min-h-11 rounded-md border border-border-strong px-5 text-small font-medium disabled:opacity-50"
    >
      Restart
    </button>
  );
}

export default function TypingTest() {
  const { state, inputRef, handleInput, restart } = useTypingTest();
  // A new key resets the text position for each test.
  const [testId, setTestId] = useState(0);
  const isFinished = state.status === "finished";
  const result = isFinished ? getResult(state) : null;
  const word = state.words[state.currentIndex] ?? "";

  // Focus on desktop only. Phones open the keyboard on tap.
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [inputRef]);

  // The engine adds one sample for every finished second.
  const limitSeconds = state.mode.kind === "time" ? state.mode.seconds : 0;
  const secondsLeft = limitSeconds - state.samples.length;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="sr-only">Typing test</h1>

      {result ? (
        <div role="status" className="font-mono">
          <p className="text-display font-semibold">
            {Math.round(result.wpm)} WPM
          </p>
          <p className="text-text-muted">
            Accuracy {Math.round(result.accuracy)}%
          </p>
          {result.invalidReasons.length > 0 && (
            <p className="text-small text-warning">
              Not counted: {result.invalidReasons.join(", ")}
            </p>
          )}
        </div>
      ) : (
        <p>
          <span className="block text-caption font-medium text-text-muted">
            Seconds left
          </span>
          <span className="font-mono text-h1 font-semibold tabular-nums">
            {secondsLeft}
          </span>
        </p>
      )}

      <div
        className="relative cursor-text rounded-sm focus-within:outline-2 focus-within:outline-offset-8 focus-within:outline-accent"
        onClick={() => inputRef.current?.focus({ preventScroll: true })}
      >
        <TypingInput
          ref={inputRef}
          maxLength={word.length + MAX_EXTRA_CHARS + 1}
          onInput={handleInput}
        />
        {/* The input stays mounted and visible so Restart can focus it. */}
        <div hidden={isFinished}>
          <TypingArea
            key={testId}
            isRunning={state.status === "running"}
            words={state.words}
            typed={state.typed}
            currentIndex={state.currentIndex}
          />
        </div>
      </div>

      <div className="flex flex-col items-center gap-2">
        <RestartButton
          key={String(isFinished)}
          delay={isFinished ? RESTART_DELAY_MS : 0}
          onClick={() => {
            setTestId((id) => id + 1);
            restart();
          }}
        />
        {state.status === "ready" && (
          <p className="text-small text-text-muted">
            Click or tap the words, then type.
          </p>
        )}
      </div>
    </div>
  );
}

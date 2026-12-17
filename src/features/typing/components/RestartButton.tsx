import { useEffect, useRef, useState } from "react";

/** Stops a trailing tap or key from starting a test right after one ends. */
const RESULT_DELAY_MS = 500;

type RestartButtonProps = {
  isResult: boolean;
  onClick: () => void;
};

/** "Restart" during a test. "Next test", focused for Enter, on results. */
export function RestartButton({ isResult, onClick }: RestartButtonProps) {
  const [isReady, setIsReady] = useState(!isResult);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const delay = isResult ? RESULT_DELAY_MS : 0;
    const timer = window.setTimeout(() => setIsReady(true), delay);
    return () => window.clearTimeout(timer);
  }, [isResult]);

  useEffect(() => {
    if (isResult && isReady) {
      buttonRef.current?.focus({ preventScroll: true });
    }
  }, [isResult, isReady]);

  // Typists hit Space out of habit, which would skip past the results.
  const ignoreSpace = (event: React.KeyboardEvent) => {
    if (isResult && event.key === " ") event.preventDefault();
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      disabled={!isReady}
      onClick={onClick}
      onKeyDown={ignoreSpace}
      onKeyUp={ignoreSpace}
      className={`min-h-11 rounded-md px-5 text-small font-medium disabled:opacity-50 ${
        isResult ? "bg-accent text-accent-fg" : "border border-border-strong"
      }`}
    >
      {isResult ? "Next test" : "Restart"}
    </button>
  );
}

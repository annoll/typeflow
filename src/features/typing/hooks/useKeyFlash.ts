import { useEffect, useRef, useState } from "react";

const GLOW_MS = 140;

export type KeyPress = { keys: string[]; isCorrect: boolean };

/** The most recent key press, cleared after the glow ends. */
export function useKeyFlash() {
  const [press, setPress] = useState<KeyPress | null>(null);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  function flash(next: KeyPress) {
    window.clearTimeout(timerRef.current);
    setPress(next);
    timerRef.current = window.setTimeout(() => setPress(null), GLOW_MS);
  }

  return [press, flash] as const;
}

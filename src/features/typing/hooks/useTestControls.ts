import { useEffect, type RefObject } from "react";

/** A smaller change in height is usually the browser's address bar. */
const KEYBOARD_MIN_HEIGHT = 150;

/** Esc to restart, and removing focus when the player can no longer type. */
export function useTestControls(
  inputRef: RefObject<HTMLInputElement | null>,
  onRestart: () => void,
) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.repeat || event.isComposing) return;
      // Esc closes an open dialog instead.
      if (document.querySelector("dialog[open]")) return;

      event.preventDefault();
      onRestart();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onRestart]);

  useEffect(() => {
    const blurInput = () => {
      if (document.activeElement === inputRef.current) {
        inputRef.current?.blur();
      }
    };

    // Stops the test from resuming by itself after switching windows.
    window.addEventListener("blur", blurInput);

    // Android can hide its keyboard without removing focus from the input.
    const viewport = window.visualViewport;
    let last = { width: viewport?.width, height: viewport?.height ?? 0 };
    const handleResize = () => {
      if (!viewport) return;
      const isSameWidth = viewport.width === last.width;
      const grewBy = viewport.height - last.height;
      last = { width: viewport.width, height: viewport.height };

      const isTouch = window.matchMedia("(pointer: coarse)").matches;
      // A width change means the screen was rotated.
      if (isTouch && isSameWidth && grewBy > KEYBOARD_MIN_HEIGHT) blurInput();
    };
    viewport?.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("blur", blurInput);
      viewport?.removeEventListener("resize", handleResize);
    };
  }, [inputRef]);
}

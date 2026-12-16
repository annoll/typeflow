import { useEffect } from "react";

/**
 * Fades the header and settings while a test runs. They come back when the
 * mouse moves, and hide again on the next keystroke. See globals.css.
 */
export function useHideChrome(isRunning: boolean) {
  useEffect(() => {
    if (!isRunning) return;

    const root = document.documentElement;
    const hide = () => root.setAttribute("data-typing", "");
    const show = () => root.removeAttribute("data-typing");
    const handlePointerMove = (event: PointerEvent) => {
      const hasMoved = event.movementX !== 0 || event.movementY !== 0;
      if (event.pointerType === "mouse" && hasMoved) show();
    };

    hide();
    document.addEventListener("input", hide);
    document.addEventListener("pointermove", handlePointerMove);

    return () => {
      document.removeEventListener("input", hide);
      document.removeEventListener("pointermove", handlePointerMove);
      show();
    };
  }, [isRunning]);
}

/**
 * Kept at the start of the hidden input so Backspace on an empty word still
 * fires an input event. Zero width, so keyboards don't treat it as a space.
 */
export const SENTINEL = "​";

export type InputAction =
  { type: "type"; char: string } | { type: "delete"; unit: "char" | "word" };

/**
 * Compares the input's old and new values. This works however the keyboard
 * changed the text, including Android composition and suggestions.
 */
export function diffInput(
  previous: string,
  next: string,
  inputType = "",
): { actions: InputAction[]; value: string } {
  if (inputType === "deleteWordBackward") {
    return { actions: [{ type: "delete", unit: "word" }], value: SENTINEL };
  }

  let same = 0;
  while (same < previous.length && previous[same] === next[same]) same++;

  const inserted = next.slice(same).replaceAll(SENTINEL, "");
  const actions: InputAction[] = [];

  for (let i = same; i < previous.length; i++) {
    actions.push({ type: "delete", unit: "char" });
  }
  for (const char of inserted) actions.push({ type: "type", char });

  // Start a fresh buffer after a space, or if the sentinel was removed.
  const keep = next.startsWith(SENTINEL) && !inserted.includes(" ");

  return { actions, value: keep ? next : SENTINEL };
}

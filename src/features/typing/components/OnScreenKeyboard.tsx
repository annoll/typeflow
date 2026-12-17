import type { KeyPress } from "../hooks/useKeyFlash";
import { keysForChar, ROWS } from "../keyboard/layout";

type OnScreenKeyboardProps = {
  press: KeyPress | null;
  /** Character to highlight as the next one, in Guide mode. */
  nextChar?: string;
};

function keyStyle(isPressed: boolean, isCorrect: boolean, isNext: boolean) {
  if (isPressed) {
    const color = isCorrect
      ? "border-accent bg-accent shadow-[0_0_16px_var(--accent)]"
      : "border-error bg-error shadow-[0_0_16px_var(--error)]";
    return `${color} text-accent-fg motion-safe:translate-y-0.5`;
  }
  return isNext
    ? "border-accent bg-surface font-bold text-text"
    : "border-border bg-surface text-text-muted";
}

/** A visual aid for mouse-and-keyboard screens. It takes no input. */
export function OnScreenKeyboard({ press, nextChar }: OnScreenKeyboardProps) {
  const next = nextChar === undefined ? [] : keysForChar(nextChar);

  return (
    <div
      aria-hidden="true"
      className="hidden flex-col items-center gap-1.5 font-mono text-caption select-none lg:pointer-fine:flex"
    >
      {ROWS.map((row, i) => (
        <div
          key={i}
          className={`flex gap-1.5 ${row.length > 1 ? "w-[738px]" : ""}`}
        >
          {row.map((key) => (
            <div
              key={key.id}
              style={{ width: key.width }}
              className={`flex h-[42px] items-center justify-center rounded-md border border-b-[3px] [@media(max-height:760px)]:h-[30px] ${
                key.width ? "shrink-0" : "flex-1"
              } ${keyStyle(
                press?.keys.includes(key.id) ?? false,
                press?.isCorrect ?? true,
                next.includes(key.id),
              )}`}
            >
              {key.label}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

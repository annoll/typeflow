import type { TextProgress } from "../engine/types";

const PAGE_SIZE = 12;
const VISIBLE_WORDS = 24;

/** Basic display for Phase 3A. Phase 3B adds lines and the caret. */
export function TypingArea({ words, typed, currentIndex }: TextProgress) {
  const start = currentIndex - (currentIndex % PAGE_SIZE);

  return (
    <p className="flex flex-wrap gap-x-[1ch] font-mono text-typing [font-variant-ligatures:none]">
      {words.slice(start, start + VISIBLE_WORDS).map((word, offset) => {
        const index = start + offset;
        const input = typed[index] ?? "";
        const letters = word + input.slice(word.length);

        return (
          <span
            key={index}
            className={index === currentIndex ? "bg-surface-muted" : undefined}
          >
            {[...letters].map((letter, i) => {
              let style = "text-text-untyped";
              if (i < input.length) {
                style =
                  input[i] === word[i]
                    ? "text-text"
                    : "text-error underline underline-offset-4";
              } else if (index < currentIndex) {
                style = "text-text-untyped underline decoration-error";
              }

              return (
                <span key={i} className={style}>
                  {letter}
                </span>
              );
            })}
          </span>
        );
      })}
    </p>
  );
}

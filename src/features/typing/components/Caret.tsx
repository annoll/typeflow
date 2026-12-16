import type { Ref } from "react";

type CaretProps = {
  ref: Ref<HTMLSpanElement>;
  isBlinking: boolean;
};

/** TypingArea moves it with `transform`. */
export function Caret({ ref, isBlinking }: CaretProps) {
  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={`absolute top-0 left-0 mt-1.5 h-6 w-0.5 bg-accent transition-transform duration-150 ease-standard lg:mt-2 lg:h-8 ${isBlinking ? "animate-blink" : ""}`}
    />
  );
}

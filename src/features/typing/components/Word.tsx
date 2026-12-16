import { memo } from "react";

type WordProps = {
  word: string;
  input: string;
  isSubmitted: boolean;
};

function letterStyle(
  word: string,
  input: string,
  index: number,
  isSubmitted: boolean,
): string {
  if (index >= input.length) {
    return isSubmitted
      ? "text-text-untyped underline decoration-error underline-offset-4"
      : "text-text-untyped";
  }
  if (index >= word.length) {
    return "text-error underline decoration-dotted underline-offset-4";
  }
  return input[index] === word[index]
    ? "text-text"
    : "text-error underline underline-offset-4";
}

/** Memoized so a keystroke re-renders only the word being typed. */
export const Word = memo(function Word({
  word,
  input,
  isSubmitted,
}: WordProps) {
  const letters = word + input.slice(word.length);

  return (
    <span className="whitespace-nowrap">
      {[...letters].map((letter, i) => (
        <span key={i} className={letterStyle(word, input, i, isSubmitted)}>
          {letter}
        </span>
      ))}
    </span>
  );
});

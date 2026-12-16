"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { TextProgress } from "../engine/types";
import { Caret } from "./Caret";
import { Word } from "./Word";

/** More than three lines of words on the widest layout. */
const RENDERED_WORDS = 50;

type TypingAreaProps = TextProgress & { isRunning: boolean };

/**
 * Shows three lines, with the current word on the first or second.
 * Remount it (change `key`) when a new test starts.
 */
export function TypingArea({
  words,
  typed,
  currentIndex,
  isRunning,
}: TypingAreaProps) {
  const listRef = useRef<HTMLParagraphElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);
  const [firstWord, setFirstWord] = useState(0);
  const [width, setWidth] = useState(0);
  const start = Math.min(firstWord, currentIndex);

  // Line breaks change when the screen is resized or rotated.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width);
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const list = listRef.current;
    const caret = caretRef.current;
    if (!list || !caret) return;

    const elements = Array.from(list.children).filter(
      (child): child is HTMLElement => child !== caret,
    );
    const current = elements[currentIndex - start];
    if (!current) return;

    // On the third line: drop the first line so this becomes the second.
    const lineTops = [...new Set(elements.map((el) => el.offsetTop))];
    const line = lineTops.indexOf(current.offsetTop);
    if (line > 1) {
      const top = lineTops[line - 1];
      const offset = elements.findIndex((el) => el.offsetTop === top);
      setFirstWord(start + offset);
      return;
    }

    const letter = current.children[typed[currentIndex]?.length ?? 0];
    const x =
      letter instanceof HTMLElement
        ? letter.offsetLeft
        : current.offsetLeft + current.offsetWidth;
    caret.style.transform = `translate(${x}px, ${current.offsetTop}px)`;
  }, [words, typed, currentIndex, start, width]);

  return (
    <div className="h-[calc(var(--type-typing-lh)*3)] overflow-hidden">
      <p
        ref={listRef}
        className="relative flex flex-wrap content-start gap-x-[1ch] font-mono text-typing [font-variant-ligatures:none]"
      >
        {words.slice(start, start + RENDERED_WORDS).map((word, offset) => {
          const index = start + offset;

          return (
            <Word
              key={index}
              word={word}
              input={typed[index] ?? ""}
              isSubmitted={index < currentIndex}
            />
          );
        })}
        <Caret ref={caretRef} isBlinking={!isRunning} />
      </p>
    </div>
  );
}

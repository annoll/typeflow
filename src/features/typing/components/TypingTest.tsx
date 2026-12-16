"use client";

import { useState } from "react";
import { usePreferences } from "@/lib/preferences-store";
import { ConfigBar } from "./ConfigBar";
import { ConfigSheet } from "./ConfigSheet";
import { TestSession } from "./TestSession";

export default function TypingTest() {
  const { mode, seconds, count, wordList, punctuation, numbers } =
    usePreferences();
  const preferences = {
    mode,
    seconds,
    count,
    wordList,
    punctuation,
    numbers,
  };
  // Keyboard users stay on the control they changed; others go to the text.
  const [focusOnStart, setFocusOnStart] = useState(true);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="sr-only">Typing test</h1>
      <div
        className="typing-chrome"
        onPointerDownCapture={() => setFocusOnStart(true)}
        onKeyDownCapture={() => setFocusOnStart(false)}
      >
        <div className="hidden sm:block">
          <ConfigBar />
        </div>
        <ConfigSheet />
      </div>
      <TestSession
        key={Object.values(preferences).join("|")}
        preferences={preferences}
        focusOnStart={focusOnStart}
      />
    </div>
  );
}

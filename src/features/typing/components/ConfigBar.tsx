"use client";

import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Toggle } from "@/components/ui/Toggle";
import { KEYBOARD_MODES, TIME_OPTIONS, WORD_OPTIONS } from "@/lib/preferences";
import { usePreferences } from "@/lib/preferences-store";
import { KeyboardButton } from "./KeyboardButton";

const toOptions = <T extends number>(values: readonly T[]) =>
  values.map((value) => ({ value, label: String(value) }));

/** Used in the page on wide screens and in the sheet on phones. */
export function ConfigBar() {
  const {
    mode,
    seconds,
    count,
    wordList,
    punctuation,
    numbers,
    testKeyboard,
    update,
  } = usePreferences();

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <SegmentedControl
        label="Mode"
        options={[
          { value: "time", label: "Time" },
          { value: "words", label: "Words" },
        ]}
        value={mode}
        onChange={(value) => update({ mode: value })}
      />
      {mode === "time" ? (
        <SegmentedControl
          label="Seconds"
          options={toOptions(TIME_OPTIONS)}
          value={seconds}
          onChange={(value) => update({ seconds: value })}
        />
      ) : (
        <SegmentedControl
          label="Number of words"
          options={toOptions(WORD_OPTIONS)}
          value={count}
          onChange={(value) => update({ count: value })}
        />
      )}
      <SegmentedControl
        label="Word list"
        options={[
          { value: "common200", label: "Top 200" },
          { value: "common1000", label: "Top 1000" },
        ]}
        value={wordList}
        onChange={(value) => update({ wordList: value })}
      />
      <Toggle
        label="Punctuation"
        isOn={punctuation}
        onChange={(value) => update({ punctuation: value })}
      />
      <Toggle
        label="Numbers"
        isOn={numbers}
        onChange={(value) => update({ numbers: value })}
      />
      <KeyboardButton
        modes={KEYBOARD_MODES}
        value={testKeyboard}
        onChange={(value) => update({ testKeyboard: value })}
      />
    </div>
  );
}

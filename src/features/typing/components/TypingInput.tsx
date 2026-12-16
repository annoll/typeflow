import type { Ref } from "react";
import { SENTINEL } from "../input/diff-input";

type TypingInputProps = {
  ref: Ref<HTMLInputElement>;
  maxLength: number;
  onInput: (value: string, inputType: string) => void;
  onFocusChange: (isFocused: boolean) => void;
  onCapsLockChange: (isOn: boolean) => void;
};

const CARET_KEYS = ["ArrowLeft", "ArrowRight", "ArrowUp", "Home", "End"];

/** Invisible but focusable. 16px text stops mobile browsers from zooming. */
export function TypingInput({
  ref,
  maxLength,
  onInput,
  onFocusChange,
  onCapsLockChange,
}: TypingInputProps) {
  return (
    <input
      ref={ref}
      type="text"
      defaultValue={SENTINEL}
      maxLength={maxLength}
      aria-label="Type the words shown"
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="off"
      spellCheck={false}
      enterKeyHint="next"
      className="absolute top-0 left-0 h-px w-px text-base opacity-0"
      onInput={(event) => {
        const { inputType = "" } = event.nativeEvent as InputEvent;
        onInput(event.currentTarget.value, inputType);
      }}
      // The text cursor must stay at the end.
      onFocus={() => onFocusChange(true)}
      onBlur={() => onFocusChange(false)}
      onKeyUp={(event) => {
        onCapsLockChange(event.getModifierState("CapsLock"));
      }}
      onKeyDown={(event) => {
        onCapsLockChange(event.getModifierState("CapsLock"));
        if (CARET_KEYS.includes(event.key)) event.preventDefault();
      }}
      onPaste={(event) => event.preventDefault()}
      onDrop={(event) => event.preventDefault()}
    />
  );
}

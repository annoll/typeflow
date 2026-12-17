import type { Preferences } from "@/lib/preferences";

type Mode = Preferences["testKeyboard"];

const LABELS: Record<Mode, string> = {
  off: "Off",
  glow: "Glow",
  guide: "Guide",
};

type KeyboardButtonProps = {
  modes: readonly Mode[];
  value: Mode;
  onChange: (mode: Mode) => void;
};

/** Cycles through the modes. Shown only where the keyboard can appear. */
export function KeyboardButton({
  modes,
  value,
  onChange,
}: KeyboardButtonProps) {
  const next = modes[(modes.indexOf(value) + 1) % modes.length] ?? "off";

  return (
    <button
      type="button"
      // Keeps focus on the typing input, so switching doesn't pause the test.
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => onChange(next)}
      className="hidden min-h-9 w-32 rounded-md border border-border px-2 text-small text-text-muted lg:pointer-fine:block"
    >
      Keyboard: {LABELS[value]}
    </button>
  );
}

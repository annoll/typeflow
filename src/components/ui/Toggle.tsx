type ToggleProps = {
  label: string;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
};

export function Toggle({ label, isOn, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      aria-pressed={isOn}
      onClick={() => onChange(!isOn)}
      className="flex min-h-11 items-center gap-1.5 rounded-md border border-border px-3 text-small text-text-muted aria-pressed:border-accent aria-pressed:text-text sm:min-h-10"
    >
      {/* A mark as well as color shows the state. */}
      <span aria-hidden="true" className="w-3 text-accent">
        {isOn ? "✓" : "+"}
      </span>
      {label}
    </button>
  );
}

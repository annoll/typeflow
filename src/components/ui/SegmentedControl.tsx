import { useId } from "react";

type SegmentedControlProps<T extends string | number> = {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T | undefined;
  onChange: (value: T) => void;
  showLabel?: boolean;
  disabled?: boolean;
};

/** Native radio buttons, so arrow keys work without extra code. */
export function SegmentedControl<T extends string | number>({
  label,
  options,
  value,
  onChange,
  showLabel = false,
  disabled = false,
}: SegmentedControlProps<T>) {
  const name = useId();

  return (
    <fieldset disabled={disabled}>
      <legend
        className={showLabel ? "mb-2 text-small text-text-muted" : "sr-only"}
      >
        {label}
      </legend>
      <div className="inline-flex flex-wrap gap-0.5 rounded-md bg-surface-muted p-0.5">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-sm px-3 text-small text-text-muted has-checked:bg-surface has-checked:text-text has-focus-visible:outline-2 has-focus-visible:outline-accent sm:min-h-9"
          >
            <input
              type="radio"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

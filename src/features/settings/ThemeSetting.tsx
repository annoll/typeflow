"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const THEMES = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
] as const;

const subscribe = () => () => {};

export function ThemeSetting() {
  const { theme, setTheme } = useTheme();
  // The saved theme is only known in the browser.
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return (
    <fieldset disabled={!isClient}>
      <legend className="mb-2 text-small text-text-muted">Theme</legend>
      <div className="inline-flex gap-0.5 rounded-md bg-surface-muted p-0.5">
        {THEMES.map(({ value, label }) => (
          <label
            key={value}
            className="flex min-h-11 cursor-pointer items-center rounded-sm px-4 text-small text-text-muted has-checked:bg-surface has-checked:text-text has-focus-visible:outline-2 has-focus-visible:outline-accent"
          >
            <input
              type="radio"
              name="theme"
              value={value}
              checked={isClient && theme === value}
              onChange={() => setTheme(value)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

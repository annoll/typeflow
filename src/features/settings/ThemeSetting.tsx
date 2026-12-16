"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";

const THEMES = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
] as const;

type ThemeName = (typeof THEMES)[number]["value"];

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
    <SegmentedControl
      label="Theme"
      showLabel
      options={THEMES}
      value={isClient ? (theme as ThemeName) : undefined}
      onChange={setTheme}
      disabled={!isClient}
    />
  );
}

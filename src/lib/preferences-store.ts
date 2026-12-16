import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DEFAULT_PREFERENCES,
  parsePreferences,
  type Preferences,
} from "./preferences";

type PreferencesStore = Preferences & {
  update: (changes: Partial<Preferences>) => void;
};

export const usePreferences = create<PreferencesStore>()(
  persist(
    (set) => ({
      ...DEFAULT_PREFERENCES,
      update: (changes) => set(changes),
    }),
    {
      name: "typeflow-preferences",
      version: 1,
      merge: (saved, current) => ({ ...current, ...parsePreferences(saved) }),
    },
  ),
);

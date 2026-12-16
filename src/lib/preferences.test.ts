import { describe, expect, it } from "vitest";
import { DEFAULT_PREFERENCES, parsePreferences } from "./preferences";

describe("parsePreferences", () => {
  it("keeps valid values", () => {
    const saved = { ...DEFAULT_PREFERENCES, mode: "words", count: 50 };
    expect(parsePreferences(saved)).toEqual(saved);
  });

  it("replaces invalid values with defaults", () => {
    const saved = { mode: "zen", seconds: 45, numbers: "yes" };
    expect(parsePreferences(saved)).toEqual(DEFAULT_PREFERENCES);
  });

  it("handles missing data", () => {
    expect(parsePreferences(null)).toEqual(DEFAULT_PREFERENCES);
  });
});

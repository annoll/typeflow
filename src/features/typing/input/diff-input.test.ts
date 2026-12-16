import { describe, expect, it } from "vitest";
import { diffInput, SENTINEL as S } from "./diff-input";

const type = (char: string) => ({ type: "type", char });
const erase = { type: "delete", unit: "char" };

describe("diffInput", () => {
  it("types an added character", () => {
    expect(diffInput(`${S}ca`, `${S}cat`)).toEqual({
      actions: [type("t")],
      value: `${S}cat`,
    });
  });

  it("deletes a removed character", () => {
    expect(diffInput(`${S}cat`, `${S}ca`).actions).toEqual([erase]);
  });

  it("handles a keyboard replacing part of a word", () => {
    expect(diffInput(`${S}teh`, `${S}the`).actions).toEqual([
      erase,
      erase,
      type("h"),
      type("e"),
    ]);
  });

  it("starts a fresh buffer after a space", () => {
    expect(diffInput(`${S}cat`, `${S}cat `)).toEqual({
      actions: [type(" ")],
      value: S,
    });
  });

  it("reports Backspace on an empty word and restores the sentinel", () => {
    expect(diffInput(S, "")).toEqual({ actions: [erase], value: S });
  });

  it("deletes a whole word", () => {
    expect(diffInput(`${S}cat`, S, "deleteWordBackward").actions).toEqual([
      { type: "delete", unit: "word" },
    ]);
  });
});

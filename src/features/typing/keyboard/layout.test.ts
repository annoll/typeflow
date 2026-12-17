import { describe, expect, it } from "vitest";
import { keysForChar } from "./layout";

describe("keysForChar", () => {
  it("finds plain keys", () => {
    expect(keysForChar("a")).toEqual(["a"]);
    expect(keysForChar("7")).toEqual(["7"]);
    expect(keysForChar(" ")).toEqual(["space"]);
  });

  it("uses the Shift on the other hand", () => {
    expect(keysForChar("A")).toEqual(["a", "shift-right"]);
    expect(keysForChar("?")).toEqual(["/", "shift-left"]);
  });

  it("ignores characters that are not on the keyboard", () => {
    expect(keysForChar("é")).toEqual([]);
  });
});

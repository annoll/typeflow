import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import type { SessionRecord } from "@/lib/db/session-repository";
import { saveResult } from "./save-result";

const record = (id: string, wpm: number) =>
  ({
    id,
    wpm,
    createdAt: "2026-12-17T00:00:00.000Z",
    kind: "test",
    valid: true,
    mode: { kind: "time", seconds: 30 },
  }) as SessionRecord;

describe("saveResult", () => {
  it("reports a new best against the saved history", async () => {
    expect(await saveResult(record("a", 50))).toEqual({ isNewBest: false });
    expect(await saveResult(record("b", 60))).toEqual({ isNewBest: true });
    // A retry must not compare the record with itself.
    expect(await saveResult(record("b", 60))).toEqual({ isNewBest: true });
  });
});

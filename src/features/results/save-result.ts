import type { TestMode, TestResult } from "@/features/typing/engine/types";
import type { TestPreferences } from "@/lib/preferences";
import { createSessionRecord } from "./session-record";

export async function saveResult(
  result: TestResult,
  mode: TestMode,
  preferences: TestPreferences,
): Promise<void> {
  const record = createSessionRecord({
    result,
    mode,
    preferences,
    input: window.matchMedia("(pointer: coarse)").matches
      ? "touch"
      : "physical",
    // `crypto.randomUUID` is missing on plain-HTTP pages.
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
    createdAt: new Date().toISOString(),
  });

  // Loaded on the first save, so Dexie doesn't slow down the test screen.
  const { sessionRepository } = await import("@/lib/db/dexie-repository");
  await sessionRepository.save(record);
}

import { useCallback, useEffect, useRef, useState } from "react";
import type { TestMode, TestResult } from "@/features/typing/engine/types";
import type { SessionRecord } from "@/lib/db/session-repository";
import type { TestPreferences } from "@/lib/preferences";
import { saveResult } from "./save-result";
import { createSessionRecord } from "./session-record";

type Outcome = { testId: number; hasFailed: boolean; isNewBest: boolean };

type SaveOptions = {
  /** Changes for every new test. */
  testId: number;
  /** Null until the test is finished. */
  result: TestResult | null;
  mode: TestMode;
  preferences: TestPreferences;
};

function newRecord(
  result: TestResult,
  mode: TestMode,
  preferences: TestPreferences,
): SessionRecord {
  return createSessionRecord({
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
}

/** Saves each finished test once and reports how that went. */
export function useSaveResult({
  testId,
  result,
  mode,
  preferences,
}: SaveOptions) {
  // A ref, because effects run again when you return to this page.
  const savedRef = useRef<{ testId: number; record: SessionRecord } | null>(
    null,
  );
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  const save = useCallback((id: number, record: SessionRecord) => {
    saveResult(record).then(
      ({ isNewBest }) =>
        setOutcome({ testId: id, hasFailed: false, isNewBest }),
      (error) => {
        console.warn("Couldn't save this result.", error);
        setOutcome({ testId: id, hasFailed: true, isNewBest: false });
      },
    );
  }, []);

  useEffect(() => {
    if (!result || savedRef.current?.testId === testId) return;

    const record = newRecord(result, mode, preferences);
    savedRef.current = { testId, record };
    save(testId, record);
  }, [testId, result, mode, preferences, save]);

  // An older test's outcome must not show on a newer one.
  const current = outcome?.testId === testId ? outcome : null;

  function retry() {
    if (!savedRef.current) return;
    setOutcome(null);
    save(savedRef.current.testId, savedRef.current.record);
  }

  return {
    isNewBest: current?.isNewBest ?? false,
    hasFailed: current?.hasFailed ?? false,
    retry,
  };
}

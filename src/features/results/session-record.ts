import type { TestMode, TestResult } from "@/features/typing/engine/types";
import type { SessionRecord } from "@/lib/db/session-repository";
import type { TestPreferences } from "@/lib/preferences";

type RecordDetails = {
  result: TestResult;
  mode: TestMode;
  preferences: TestPreferences;
  input: SessionRecord["input"];
  id: string;
  createdAt: string;
};

export function createSessionRecord({
  result,
  mode,
  preferences,
  input,
  id,
  createdAt,
}: RecordDetails): SessionRecord {
  const { invalidReasons, ...metrics } = result;
  const { wordList, punctuation, numbers } = preferences;

  return {
    ...metrics,
    id,
    schemaVersion: 1,
    createdAt,
    kind: "test",
    mode,
    wordList,
    punctuation,
    numbers,
    input,
    valid: invalidReasons.length === 0,
  };
}

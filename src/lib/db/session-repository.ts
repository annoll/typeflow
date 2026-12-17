import type {
  CharacterCounts,
  KeyStat,
  SecondSample,
  TestMode,
} from "@/features/typing/engine/types";

/** One finished test. The typed text itself is never stored. */
export type SessionRecord = {
  id: string;
  schemaVersion: 1;
  /** ISO 8601. */
  createdAt: string;
  kind: "test" | "drill";
  mode: TestMode;
  wordList: "common200" | "common1000";
  punctuation: boolean;
  numbers: boolean;
  input: "physical" | "touch";
  durationMs: number;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  chars: CharacterCounts;
  samples: readonly SecondSample[];
  keyStats: Readonly<Record<string, KeyStat>>;
  /** Invalid results are kept but never count toward bests or averages. */
  valid: boolean;
};

export interface SessionRepository {
  save(record: SessionRecord): Promise<void>;
  /** Newest first. */
  list(limit?: number): Promise<SessionRecord[]>;
  replaceAll(records: SessionRecord[]): Promise<void>;
  clear(): Promise<void>;
}

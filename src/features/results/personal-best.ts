import type { SessionRecord } from "@/lib/db/session-repository";

/** Bests are compared only within the same key. */
export function configKey(record: SessionRecord): string {
  const { mode, wordList, punctuation, numbers, input } = record;
  const length = mode.kind === "time" ? mode.seconds : mode.count;
  return [mode.kind, length, wordList, punctuation, numbers, input].join("|");
}

/** The fastest earlier test with the same setup, if any. */
export function findBest(
  history: readonly SessionRecord[],
  record: SessionRecord,
): SessionRecord | undefined {
  const key = configKey(record);
  let best: SessionRecord | undefined;

  for (const item of history) {
    const isComparable =
      item.id !== record.id &&
      item.valid &&
      item.kind === "test" &&
      configKey(item) === key;
    if (isComparable && (!best || item.wpm > best.wpm)) best = item;
  }
  return best;
}

/** The first test of a setup has nothing to beat, so it is not a "new best". */
export function isNewBest(
  history: readonly SessionRecord[],
  record: SessionRecord,
): boolean {
  if (!record.valid || record.kind !== "test") return false;
  const best = findBest(history, record);
  return best !== undefined && record.wpm > best.wpm;
}

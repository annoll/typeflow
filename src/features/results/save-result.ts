import type { SessionRecord } from "@/lib/db/session-repository";
import { isNewBest } from "./personal-best";

/** Saving the same record again is safe, so this can be retried. */
export async function saveResult(
  record: SessionRecord,
): Promise<{ isNewBest: boolean }> {
  // Loaded on the first save, so Dexie doesn't slow down the test screen.
  const { sessionRepository } = await import("@/lib/db/dexie-repository");
  const history = await sessionRepository.list();
  await sessionRepository.save(record);
  return { isNewBest: isNewBest(history, record) };
}

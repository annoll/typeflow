import Dexie, { type EntityTable } from "dexie";
import type { SessionRecord, SessionRepository } from "./session-repository";

class TypeflowDatabase extends Dexie {
  sessions!: EntityTable<SessionRecord, "id">;

  constructor() {
    super("typeflow");
    // Only indexed fields are listed. Add a new version to change them.
    this.version(1).stores({ sessions: "id, createdAt" });
  }
}

const db = new TypeflowDatabase();

export const sessionRepository: SessionRepository = {
  async save(record) {
    await db.sessions.put(record);
  },
  list(limit) {
    const newest = db.sessions.orderBy("createdAt").reverse();
    return (limit === undefined ? newest : newest.limit(limit)).toArray();
  },
  async replaceAll(records) {
    await db.transaction("rw", db.sessions, async () => {
      await db.sessions.clear();
      await db.sessions.bulkPut(records);
    });
  },
  async clear() {
    await db.sessions.clear();
  },
};

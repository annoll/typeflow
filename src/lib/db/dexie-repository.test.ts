import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { sessionRepository } from "./dexie-repository";
import type { SessionRecord } from "./session-repository";

const record = (id: string, createdAt: string) =>
  ({ id, createdAt }) as SessionRecord;

const older = record("a", "2026-12-01T00:00:00.000Z");
const newer = record("b", "2026-12-02T00:00:00.000Z");

describe("sessionRepository", () => {
  beforeEach(() => sessionRepository.clear());

  it("lists the newest first, with an optional limit", async () => {
    await sessionRepository.save(older);
    await sessionRepository.save(newer);

    expect(await sessionRepository.list()).toEqual([newer, older]);
    expect(await sessionRepository.list(1)).toEqual([newer]);
  });

  it("does not duplicate a record saved twice", async () => {
    await sessionRepository.save(older);
    await sessionRepository.save(older);

    expect(await sessionRepository.list()).toHaveLength(1);
  });

  it("replaces everything", async () => {
    await sessionRepository.save(older);
    await sessionRepository.replaceAll([newer]);

    expect(await sessionRepository.list()).toEqual([newer]);
  });
});

import { useLiveQuery } from "dexie-react-hooks";
import { sessionRepository } from "@/lib/db/dexie-repository";
import type { SessionRecord } from "@/lib/db/session-repository";

type Sessions =
  | { status: "loading" }
  | { status: "failed" }
  | { status: "ready"; records: SessionRecord[] };

/** Every saved session, newest first. Updates when a new one is saved. */
export function useSessions(): Sessions {
  const sessions = useLiveQuery<Sessions>(() =>
    sessionRepository.list().then(
      (records): Sessions => ({ status: "ready", records }),
      (error): Sessions => {
        console.warn("Couldn't load your history.", error);
        return { status: "failed" };
      },
    ),
  );
  return sessions ?? { status: "loading" };
}

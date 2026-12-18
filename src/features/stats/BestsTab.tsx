import type { SessionRecord } from "@/lib/db/session-repository";
import { describeSetup, personalBests } from "./compute-stats";
import { formatDate } from "./format-date";

const HEAD = "pr-3 pb-2 text-left text-caption font-medium text-text-muted";
const CELL = "border-t border-border py-3 pr-3";

export function BestsTab({ tests }: { tests: readonly SessionRecord[] }) {
  const bests = personalBests(tests);

  if (bests.length === 0) {
    return (
      <p className="text-small text-text-muted">
        No counted tests yet, so there is no best to show.
      </p>
    );
  }

  return (
    <table className="w-full text-small">
      <caption className="sr-only">Personal best for each setup</caption>
      <thead>
        <tr>
          <th scope="col" className={HEAD}>
            Setup
          </th>
          <th scope="col" className={HEAD}>
            Best
          </th>
          {/* Hidden on phones to keep the table narrow. */}
          <th scope="col" className={`${HEAD} hidden sm:table-cell`}>
            Accuracy
          </th>
          <th scope="col" className={HEAD}>
            Date
          </th>
        </tr>
      </thead>
      <tbody>
        {bests.map((best) => (
          <tr key={best.id}>
            <th scope="row" className={`${CELL} text-left font-normal`}>
              {describeSetup(best)}
            </th>
            <td className={`${CELL} font-mono whitespace-nowrap`}>
              {Math.round(best.wpm)} WPM
            </td>
            <td className={`${CELL} hidden font-mono sm:table-cell`}>
              {Math.floor(best.accuracy)}%
            </td>
            <td className={CELL}>{formatDate(best.createdAt)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

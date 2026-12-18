import { useState } from "react";
import type { SessionRecord } from "@/lib/db/session-repository";
import { describeSetup } from "./compute-stats";
import { formatDate } from "./format-date";

const PAGE_SIZE = 20;
const HEAD = "pr-3 pb-2 text-left text-caption font-medium text-text-muted";
const CELL = "border-t border-border py-3 pr-3";

const NOT_COUNTED = (
  <span className="text-caption text-warning">Not counted</span>
);

export function HistoryTab({ tests }: { tests: readonly SessionRecord[] }) {
  const [shown, setShown] = useState(PAGE_SIZE);
  const visible = tests.slice(0, shown);

  return (
    <div className="flex flex-col items-start gap-4">
      <table className="hidden w-full text-small sm:table">
        <caption className="sr-only">Test history, newest first</caption>
        <thead>
          <tr>
            {["Date", "Setup", "WPM", "Accuracy", "Status"].map((title) => (
              <th key={title} scope="col" className={HEAD}>
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visible.map((test) => (
            <tr key={test.id}>
              <td className={CELL}>{formatDate(test.createdAt)}</td>
              <td className={CELL}>{describeSetup(test)}</td>
              <td className={`${CELL} font-mono`}>{Math.round(test.wpm)}</td>
              <td className={`${CELL} font-mono`}>
                {Math.floor(test.accuracy)}%
              </td>
              <td className={CELL}>{!test.valid && NOT_COUNTED}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Phones get stacked rows. */}
      <ul className="w-full sm:hidden">
        {visible.map((test) => (
          <li
            key={test.id}
            className="flex justify-between gap-3 border-t border-border py-3"
          >
            <div>
              <p className="text-small">
                <span className="font-mono text-h2 font-semibold">
                  {Math.round(test.wpm)}
                </span>{" "}
                WPM
              </p>
              <p className="text-caption text-text-muted">
                {describeSetup(test)} · {formatDate(test.createdAt)}
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-h2 font-semibold">
                {Math.floor(test.accuracy)}%
              </p>
              <p className="text-caption text-text-muted">
                {test.valid ? "accuracy" : NOT_COUNTED}
              </p>
            </div>
          </li>
        ))}
      </ul>

      {tests.length > shown && (
        <button
          type="button"
          onClick={() => setShown(shown + PAGE_SIZE)}
          className="min-h-11 rounded-md border border-border-strong px-5 text-small font-medium"
        >
          Show more
        </button>
      )}
    </div>
  );
}

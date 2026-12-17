import { MetricStat } from "@/components/ui/MetricStat";
import type { TestResult } from "@/features/typing/engine/types";
import { formatResult, INVALID_REASON_TEXT, mostMissed } from "./summarize";

type ResultSummaryProps = {
  result: TestResult;
  isNewBest: boolean;
  /** Set only when saving failed. */
  onRetrySave?: () => void;
};

export function ResultSummary({
  result,
  isNewBest,
  onRetrySave,
}: ResultSummaryProps) {
  const values = formatResult(result);
  const missedKeys = mostMissed(result.keyStats);

  return (
    <section aria-labelledby="results-title" className="flex flex-col gap-6">
      <h2 id="results-title" className="sr-only">
        Results
      </h2>

      {onRetrySave && (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p className="text-small text-error">
            Couldn&apos;t save this result.
          </p>
          <button
            type="button"
            onClick={onRetrySave}
            className="min-h-11 rounded-md border border-border-strong px-4 text-small font-medium"
          >
            Retry
          </button>
        </div>
      )}

      {isNewBest && (
        <p className="text-small font-medium text-success">New best</p>
      )}

      {result.invalidReasons.length > 0 && (
        <p className="text-small text-warning">
          Not counted toward bests:{" "}
          {result.invalidReasons
            .map((reason) => INVALID_REASON_TEXT[reason])
            .join(", ")}
          .
        </p>
      )}

      <dl className="flex gap-12">
        <MetricStat label="WPM" value={values.wpm} size="large" />
        <MetricStat label="Accuracy" value={values.accuracy} size="large" />
      </dl>

      <dl className="grid grid-cols-2 gap-4 sm:flex sm:gap-12">
        <MetricStat label="Raw WPM" value={values.rawWpm} />
        <MetricStat label="Consistency" value={values.consistency} />
        <MetricStat
          label="Correct / wrong / extra / missed"
          value={values.chars}
        />
        <MetricStat label="Time" value={values.time} />
      </dl>

      <div>
        <h3 className="text-caption font-medium text-text-muted">
          Most missed
        </h3>
        {missedKeys.length > 0 ? (
          <ul className="mt-1 flex gap-2">
            {missedKeys.map((key) => (
              <li
                key={key}
                className="flex h-9 min-w-9 items-center justify-center rounded-sm border border-border bg-surface px-2 font-mono text-h2"
              >
                {key}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-small">No missed keys.</p>
        )}
      </div>
    </section>
  );
}

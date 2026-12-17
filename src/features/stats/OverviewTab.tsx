import { MetricStat } from "@/components/ui/MetricStat";
import type { SessionRecord } from "@/lib/db/session-repository";
import {
  accuracyDomain,
  formatTimeTyped,
  summarizeTests,
  trendPoints,
  wpmDomain,
} from "./compute-stats";
import { TrendChart } from "./TrendChart";

/** A dash until there is a valid test to measure. */
const show = (value: number | null, suffix = "") =>
  value === null ? "–" : `${Math.round(value)}${suffix}`;

export function OverviewTab({ tests }: { tests: readonly SessionRecord[] }) {
  const summary = summarizeTests(tests);
  const points = trendPoints(tests);
  const dates = points.map((point) => point.createdAt);
  const speeds = points.map((point) => point.wpm);
  const accuracies = points.map((point) => point.accuracy);
  const items = [
    { label: "Tests completed", value: String(summary.completed) },
    { label: "Time typed", value: formatTimeTyped(summary.timeMs) },
    { label: "Average WPM", value: show(summary.averageWpm) },
    { label: "Best WPM", value: show(summary.bestWpm) },
    {
      label: "Average accuracy",
      // Rounded down, like on the results screen.
      value: show(
        summary.averageAccuracy && Math.floor(summary.averageAccuracy),
        "%",
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {items.map((item) => (
          <MetricStat key={item.label} {...item} size="title" />
        ))}
      </dl>
      {points.length < 2 ? (
        <p className="text-small text-text-muted">
          Trends appear after 2 counted tests.
        </p>
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          <TrendChart
            title="WPM"
            unit=" WPM"
            values={speeds}
            dates={dates}
            domain={wpmDomain(speeds)}
          />
          <TrendChart
            title="Accuracy"
            unit="%"
            values={accuracies}
            dates={dates}
            domain={accuracyDomain(accuracies)}
          />
        </div>
      )}
    </div>
  );
}

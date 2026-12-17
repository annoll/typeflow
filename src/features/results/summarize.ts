import type {
  InvalidReason,
  KeyStat,
  SecondSample,
  TestResult,
} from "@/features/typing/engine/types";

export const INVALID_REASON_TEXT: Record<InvalidReason, string> = {
  "low-accuracy": "accuracy was under 50%",
  idle: "there was no typing for over 5 seconds",
  paused: "the test was paused",
};

/** Keys with the most errors. Ties go to the higher error rate. */
export function mostMissed(
  keyStats: Readonly<Record<string, KeyStat>>,
  limit = 3,
): string[] {
  const rate = (stat: KeyStat) => stat.errors / stat.attempts;

  return Object.entries(keyStats)
    .filter(([, stat]) => stat.errors > 0)
    .sort(([, a], [, b]) => b.errors - a.errors || rate(b) - rate(a))
    .slice(0, limit)
    .map(([key]) => key);
}

/** The chart in words, for screen readers. */
export function describeSamples(samples: readonly SecondSample[]): string {
  const speeds = samples.map((sample) => Math.round(sample.rawWpm));
  return `Raw WPM for each of ${speeds.length} seconds, from a low of ${Math.min(...speeds)} to a high of ${Math.max(...speeds)}.`;
}

/** Accuracy is rounded down so 99.6% is never shown as 100%. */
export function formatResult(result: TestResult) {
  const { correct, incorrect, extra, missed } = result.chars;

  return {
    wpm: String(Math.round(result.wpm)),
    accuracy: `${Math.floor(result.accuracy)}%`,
    rawWpm: String(Math.round(result.rawWpm)),
    consistency: `${Math.round(result.consistency)}%`,
    chars: `${correct}/${incorrect}/${extra}/${missed}`,
    time: `${Math.round(result.durationMs / 1000)}s`,
  };
}

import Link from "next/link";
import type { SessionRecord } from "@/lib/db/session-repository";
import {
  hasKeyData,
  MIN_KEY_ATTEMPTS,
  RECENT_LIMIT,
  weakKeys,
  type InputType,
} from "./compute-stats";

type WeakKeysProps = {
  records: readonly SessionRecord[];
  input: InputType;
};

export function WeakKeys({ records, input }: WeakKeysProps) {
  const keys = weakKeys(records, input);
  const worst = keys[0]?.errorRate ?? 0;

  return (
    <section aria-labelledby="weak-keys-title" className="max-w-xl">
      <h2 id="weak-keys-title" className="mb-3 text-h2 font-semibold">
        Weak keys
      </h2>

      {keys.length > 0 ? (
        <>
          <ul className="flex flex-col gap-2">
            {keys.map(({ key, errorRate, attempts }) => (
              <li
                key={key}
                className="grid grid-cols-[36px_1fr_auto] items-center gap-3 text-small"
              >
                <span className="flex h-9 items-center justify-center rounded-sm border border-border bg-surface font-mono text-h2 font-semibold">
                  {key}
                </span>
                <span
                  aria-hidden="true"
                  className="h-2 rounded-full bg-surface-muted"
                >
                  <span
                    className="block h-2 rounded-full bg-error"
                    style={{ width: `${(errorRate / worst) * 100}%` }}
                  />
                </span>
                <span className="font-mono tabular-nums">
                  {errorRate.toFixed(1)}%{" "}
                  <span className="text-caption text-text-muted">
                    of {attempts}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-small text-text-muted">
            Error rate in the last {RECENT_LIMIT} counted tests, for keys typed{" "}
            {MIN_KEY_ATTEMPTS} times or more.
          </p>
        </>
      ) : hasKeyData(records, input) ? (
        <p className="text-small text-text-muted">
          No weak keys in your recent tests.
        </p>
      ) : (
        <p className="text-small text-text-muted">
          Not enough data yet.{" "}
          <Link href="/" className="text-accent underline">
            Start a test
          </Link>
        </p>
      )}
    </section>
  );
}

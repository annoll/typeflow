type MetricStatProps = {
  label: string;
  value: string;
  size?: "large" | "medium";
};

/** A label over its value. Place inside a `<dl>`. */
export function MetricStat({ label, value, size = "medium" }: MetricStatProps) {
  return (
    <div>
      <dt className="text-caption font-medium text-text-muted">{label}</dt>
      <dd
        className={`font-mono font-semibold tabular-nums ${
          size === "large" ? "text-display" : "text-h2"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

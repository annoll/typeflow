const SIZES = { large: "text-display", title: "text-h1", medium: "text-h2" };

type MetricStatProps = {
  label: string;
  value: string;
  size?: "large" | "title" | "medium";
};

/** A label over its value. Place inside a `<dl>`. */
export function MetricStat({ label, value, size = "medium" }: MetricStatProps) {
  return (
    <div>
      <dt className="text-caption font-medium text-text-muted">{label}</dt>
      <dd className={`font-mono font-semibold tabular-nums ${SIZES[size]}`}>
        {value}
      </dd>
    </div>
  );
}

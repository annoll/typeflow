import dynamic from "next/dynamic";

const SingleLineChart = dynamic(
  () => import("@/components/charts/SingleLineChart"),
  { ssr: false },
);

type TrendChartProps = {
  title: string;
  /** Oldest first. */
  values: readonly number[];
  dates: readonly string[];
  domain: [number, number];
  unit: string;
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en", { month: "short", day: "numeric" });

export function TrendChart({
  title,
  values,
  dates,
  domain,
  unit,
}: TrendChartProps) {
  const format = (value: number) => `${Math.floor(value)}${unit}`;
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;

  return (
    <figure>
      <figcaption className="mb-2 text-h2 font-semibold">{title}</figcaption>
      <div aria-hidden="true" className="font-mono">
        <div className="h-44">
          <SingleLineChart
            name={title}
            points={values.map((y, i) => ({ x: i, y }))}
            domain={domain}
            // 90, 95, 100 for accuracy; whole steps of five or more for WPM.
            tickCount={unit === "%" ? 3 : 5}
            formatLabel={(x) => formatDate(dates[x] ?? "")}
            // The WPM tooltip already names its unit.
            formatValue={unit === "%" ? format : (v) => String(Math.floor(v))}
          />
        </div>
        <p className="flex justify-between pl-9 text-caption text-text-muted">
          <span>older</span>
          <span>latest</span>
        </p>
      </div>
      {/* Also the chart's text summary for screen readers. */}
      <p className="mt-2 text-small text-text-muted">
        Last {values.length} counted tests. Latest {format(values.at(-1) ?? 0)},
        average {format(mean)}.
      </p>
    </figure>
  );
}

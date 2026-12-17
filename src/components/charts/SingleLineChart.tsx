"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type ChartPoint = { x: number; y: number };

type SingleLineChartProps = {
  points: ChartPoint[];
  /** Name of the value in the tooltip. */
  name: string;
  formatLabel: (x: number) => string;
  /** Leave out to hide the labels under the chart. */
  formatTick?: (x: number) => string;
  formatValue?: (y: number) => string;
  domain?: [number, number];
  tickCount?: number;
};

const TICK = { fill: "var(--text-muted)", fontSize: 12 };

/**
 * One accent line. Fills its parent, which sets the height and provides the
 * text summary. Loaded with `next/dynamic`, so keep the default export.
 */
export default function SingleLineChart({
  points,
  name,
  formatLabel,
  formatTick,
  formatValue = (y) => String(Math.round(y)),
  domain,
  tickCount,
}: SingleLineChartProps) {
  return (
    <ResponsiveContainer
      width="100%"
      height="100%"
      initialDimension={{ width: 320, height: 160 }}
    >
      <LineChart
        data={points}
        accessibilityLayer={false}
        margin={{ top: 8, right: 8, bottom: 8, left: 0 }}
      >
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="x"
          tick={formatTick ? TICK : false}
          height={formatTick ? 30 : 1}
          tickLine={false}
          stroke="var(--border)"
          minTickGap={24}
          tickFormatter={formatTick}
        />
        <YAxis
          domain={domain}
          allowDecimals={false}
          tickCount={tickCount}
          tick={TICK}
          tickLine={false}
          axisLine={false}
          width={36}
        />
        <Tooltip
          isAnimationActive={false}
          contentStyle={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            fontSize: 12,
          }}
          labelFormatter={(x) => formatLabel(Number(x))}
          formatter={(value) => [formatValue(Number(value)), name]}
        />
        <Line
          dataKey="y"
          stroke="var(--accent)"
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

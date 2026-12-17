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
import type { SecondSample } from "@/features/typing/engine/types";

const TICK = { fill: "var(--text-muted)", fontSize: 12 };

/** Loaded with `next/dynamic`, so keep the default export. */
export default function WpmChart({
  samples,
}: {
  samples: readonly SecondSample[];
}) {
  return (
    <ResponsiveContainer
      width="100%"
      height="100%"
      initialDimension={{ width: 320, height: 160 }}
    >
      <LineChart
        data={[...samples]}
        // The text summary next to the chart serves screen readers.
        accessibilityLayer={false}
        margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
      >
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="second"
          tick={TICK}
          tickLine={false}
          stroke="var(--border)"
          minTickGap={24}
          tickFormatter={(second) => `${second}s`}
        />
        <YAxis tick={TICK} tickLine={false} axisLine={false} width={36} />
        <Tooltip
          isAnimationActive={false}
          contentStyle={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            fontSize: 12,
          }}
          labelFormatter={(second) => `Second ${second}`}
          formatter={(value) => [Math.round(Number(value)), "Raw WPM"]}
        />
        <Line
          dataKey="rawWpm"
          stroke="var(--accent)"
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

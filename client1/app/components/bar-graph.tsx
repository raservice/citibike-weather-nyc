"use client";

import {
  BarChart,
  Bar,
  LabelList,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function BarGraph({
  data,
  xKey,
  yKey,
  barColor = "var(--color-primary)",
  xAxisLabel,
  yAxisLabel,
  xTickAngle = 0,
}: {
  data: any[];
  xKey: string;
  yKey: string;
  barColor?: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
  xTickAngle?: number;
}) {
  const rotatedTicks = xTickAngle !== 0;

  return (
    <div className="w-full h-64 rounded-xl border border-slate-800 bg-slate-950/70 p-4 shadow-md">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 14, right: 24, left: 8, bottom: rotatedTicks ? 56 : 30 }}>
          <CartesianGrid stroke="rgba(0,0,0,0.1)" vertical={false} />
          <XAxis
            dataKey={xKey}
            stroke="var(--foreground)"
            tick={{ fill: "var(--foreground)" }}
            interval={0}
            angle={xTickAngle}
            textAnchor={rotatedTicks ? "end" : "middle"}
            height={rotatedTicks ? 60 : 30}
            label={xAxisLabel ? { value: xAxisLabel, position: "insideBottom", offset: -2, fill: "var(--foreground)" } : undefined}
          />
          <YAxis
            stroke="var(--foreground)"
            tick={{ fill: "var(--foreground)" }}
            label={yAxisLabel ? { value: yAxisLabel, angle: -90, position: "insideLeft", offset: 6, fill: "var(--foreground)" } : undefined}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--color-neutral)",
              borderRadius: "8px",
              border: "1px solid var(--color-secondary)",
            }}
            formatter={(value) => (typeof value === "number" ? value.toLocaleString() : value)}
          />
          <Bar
            dataKey={yKey}
            fill={barColor}
            radius={[6, 6, 0, 0]}
            barSize={40}
          >
            <LabelList
              dataKey={yKey}
              position="top"
              formatter={(value) =>
                typeof value === "number" ? value.toFixed(1).replace(/\.0$/, "") : String(value ?? "")
              }
              fill="var(--foreground)"
              fontSize={12}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

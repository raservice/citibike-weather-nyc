"use client";

import {
  BarChart,
  Bar,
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
}: {
  data: any[];
  xKey: string;
  yKey: string;
  barColor?: string;
}) {
  return (
    <div className="w-full h-64 bg-neutral rounded-xl p-4 shadow-md">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
          <CartesianGrid stroke="rgba(0,0,0,0.1)" vertical={false} />
          <XAxis
            dataKey={xKey}
            stroke="var(--foreground)"
            tick={{ fill: "var(--foreground)" }}
          />
          <YAxis
            stroke="var(--foreground)"
            tick={{ fill: "var(--foreground)" }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--color-neutral)",
              borderRadius: "8px",
              border: "1px solid var(--color-secondary)",
            }}
          />
          <Bar
            dataKey={yKey}
            fill={barColor}
            radius={[6, 6, 0, 0]}
            barSize={40}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

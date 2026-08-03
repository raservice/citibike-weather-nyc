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

function wrapAxisLabel(value: string, maxCharactersPerLine = 16) {
  return value.split(/\s+/).reduce<string[]>((lines, word) => {
    const currentLine = lines[lines.length - 1];

    if (!currentLine) {
      lines.push(word);
      return lines;
    }

    if (`${currentLine} ${word}`.length <= maxCharactersPerLine) {
      lines[lines.length - 1] = `${currentLine} ${word}`;
      return lines;
    }

    lines.push(word);
    return lines;
  }, []);
}

function WrappedYAxisLabel({
  value,
  viewBox,
}: {
  value?: string;
  viewBox?: { x?: number; y?: number; width?: number; height?: number };
}) {
  if (!value || !viewBox) {
    return null;
  }

  const lines = wrapAxisLabel(value);
  const rotationX = (viewBox.x ?? 0) - 28;
  const rotationY = (viewBox.y ?? 0) + (viewBox.height ?? 0) / 2;
  const firstLineOffset = `${-((lines.length - 1) * 1.1) / 2}em`;

  return (
    <text
      x={rotationX}
      y={rotationY}
      fill="var(--foreground)"
      textAnchor="middle"
      transform={`rotate(-90, ${rotationX}, ${rotationY})`}
    >
      {lines.map((line, index) => (
        <tspan key={`${line}-${index}`} x={rotationX} dy={index === 0 ? firstLineOffset : "1.1em"}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

export default function BarGraph({
  data,
  xKey,
  yKey,
  barColor = "var(--color-primary)",
  xAxisLabel,
  yAxisLabel,
  xTickAngle = 0,
  showBarLabels = true,
}: {
  data: any[];
  xKey: string;
  yKey: string;
  barColor?: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
  xTickAngle?: number;
  showBarLabels?: boolean;
}) {
  const rotatedTicks = xTickAngle !== 0;

  return (
    <div className="w-full h-96 rounded-xl border border-slate-800 bg-slate-950/70 p-4 shadow-md">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 14, right: 24, left: 52, bottom: rotatedTicks ? 100 : 32 }} style={{ overflow: 'visible' }}>
          <CartesianGrid stroke="rgba(0,0,0,0.1)" vertical={false} />
          <XAxis
            dataKey={xKey}
            stroke="var(--foreground)"
            tick={{ fill: "var(--foreground)" }}
            interval={0}
            angle={xTickAngle}
            textAnchor={rotatedTicks ? "end" : "middle"}
            height={rotatedTicks ? 100 : 32}
            label={xAxisLabel ? { value: xAxisLabel, position: "insideBottom", offset: rotatedTicks ? -30 : -20, fill: "var(--foreground)" } : undefined}
          />
          <YAxis
            stroke="var(--foreground)"
            tick={{ fill: "var(--foreground)" }}
            width={96}
            label={yAxisLabel ? <WrappedYAxisLabel value={yAxisLabel} /> : undefined}
          />
          <Tooltip
            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #475569',
              borderRadius: '8px',
              padding: '8px 12px',
              fontSize: '13px',
              color: 'var(--foreground)',
            }}
            formatter={(value) =>
              [typeof value === 'number' ? value.toLocaleString() : value, yAxisLabel ?? yKey]
            }
            labelStyle={{ color: '#94a3b8', marginBottom: '2px' }}
          />
          <Bar
            dataKey={yKey}
            fill={barColor}
            radius={[6, 6, 0, 0]}
            barSize={40}
          >
            {showBarLabels && (
              <LabelList
                dataKey={yKey}
                position="top"
                formatter={(value) =>
                  typeof value === "number" ? value.toFixed(1).replace(/\.0$/, "") : String(value ?? "")
                }
                fill="var(--foreground)"
                fontSize={12}
              />
            )}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

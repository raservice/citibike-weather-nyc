import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import BarGraph from "./bar-graph";

vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  BarChart: ({
    children,
    margin,
    style,
  }: {
    children: React.ReactNode;
    margin?: { bottom?: number };
    style?: { overflow?: string };
  }) => (
    <div
      data-testid="bar-chart"
      data-bottom={String(margin?.bottom ?? "")}
      data-overflow={style?.overflow ?? ""}
    >
      {children}
    </div>
  ),
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  XAxis: ({
    dataKey,
    angle,
    textAnchor,
    height,
    label,
  }: {
    dataKey: string;
    angle?: number;
    textAnchor?: string;
    height?: number;
    label?: { value?: string };
  }) => (
    <div
      data-testid="x-axis"
      data-key={dataKey}
      data-angle={String(angle ?? "")}
      data-anchor={textAnchor ?? ""}
      data-height={String(height ?? "")}
    >
      {label?.value ?? ""}
    </div>
  ),
  YAxis: ({
    width,
    label,
  }: {
    width?: number;
    label?: React.ReactNode;
  }) => {
    const labelValue = React.isValidElement<{ value?: string }>(label) ? label.props.value : undefined;

    return (
      <div data-testid="y-axis" data-width={String(width ?? "")}>
        {React.isValidElement(label)
          ? labelValue === "Missing ViewBox Label"
            ? label
            : React.cloneElement(label, {
                viewBox: { x: 0, y: 0, width: width ?? 0, height: 240 },
              })
          : label}
      </div>
    );
  },
  Tooltip: ({
    formatter,
  }: {
    formatter?: (value: unknown) => [unknown, unknown];
  }) => {
    const numericResult = formatter ? formatter(1234) : ["", ""];
    const stringResult = formatter ? formatter("cloudy") : ["", ""];

    return (
      <div data-testid="tooltip">
        {String(numericResult[0])}|{String(numericResult[1])}|{String(stringResult[0])}|{String(stringResult[1])}
      </div>
    );
  },
  Bar: ({
    children,
    dataKey,
    fill,
    barSize,
  }: {
    children?: React.ReactNode;
    dataKey: string;
    fill?: string;
    barSize?: number;
  }) => (
    <div data-testid="bar" data-key={dataKey} data-fill={fill ?? ""} data-size={String(barSize ?? "")}>
      {children}
    </div>
  ),
  LabelList: ({
    dataKey,
    position,
    formatter,
  }: {
    dataKey: string;
    position?: string;
    formatter?: (value: unknown) => unknown;
  }) => {
    const numericResult = formatter ? formatter(10) : "";
    const stringResult = formatter ? formatter("peak") : "";

    return (
      <div data-testid="label-list" data-key={dataKey} data-position={position ?? ""}>
        {String(numericResult)}|{String(stringResult)}
      </div>
    );
  },
}));

describe("BarGraph", () => {
  it("renders rotated axes, tooltip formatting, and bar labels", () => {
    render(
      <BarGraph
        data={[{ station: "A", trips: 12.5 }]}
        xKey="station"
        yKey="trips"
        xAxisLabel="Stations"
        yAxisLabel="Trips"
        xTickAngle={45}
      />
    );

    expect(screen.getByTestId("bar-chart")).toHaveAttribute("data-bottom", "100");
    expect(screen.getByTestId("bar-chart")).toHaveAttribute("data-overflow", "visible");
    expect(screen.getByTestId("x-axis")).toHaveAttribute("data-angle", "45");
    expect(screen.getByTestId("x-axis")).toHaveAttribute("data-anchor", "end");
    expect(screen.getByTestId("x-axis")).toHaveTextContent("Stations");
    expect(screen.getByTestId("y-axis")).toHaveAttribute("data-width", "96");
    expect(screen.getByTestId("y-axis")).toHaveTextContent("Trips");
    expect(screen.getByTestId("tooltip")).toHaveTextContent("1,234|Trips|cloudy|Trips");
    expect(screen.getByTestId("label-list")).toHaveTextContent("10|peak");
    expect(screen.getByTestId("bar")).toHaveAttribute("data-fill", "var(--color-primary)");
    expect(screen.getByTestId("bar")).toHaveAttribute("data-size", "40");
  });

  it("wraps long y-axis labels onto multiple lines", () => {
    render(
      <BarGraph
        data={[{ station: "A", trips: 12.5 }]}
        xKey="station"
        yKey="trips"
        yAxisLabel="Bad Weather Days Above Normal"
      />
    );

    const yAxis = screen.getByTestId("y-axis");
    const lines = Array.from(yAxis.querySelectorAll("tspan")).map((node) => node.textContent);

    expect(lines).toEqual(["Bad Weather Days", "Above Normal"]);
  });

  it("skips rendering a y-axis label when recharts does not provide a viewBox", () => {
    render(
      <BarGraph
        data={[{ station: "A", trips: 12.5 }]}
        xKey="station"
        yKey="trips"
        yAxisLabel="Missing ViewBox Label"
      />
    );

    const yAxis = screen.getByTestId("y-axis");

    expect(yAxis).toBeEmptyDOMElement();
  });

  it("renders straight ticks, yKey tooltip fallback, and no bar labels when disabled", () => {
    render(
      <BarGraph
        data={[{ hour: "08:00", riders: 8 }]}
        xKey="hour"
        yKey="riders"
        barColor="#123456"
        showBarLabels={false}
      />
    );

    expect(screen.getByTestId("bar-chart")).toHaveAttribute("data-bottom", "32");
    expect(screen.getByTestId("x-axis")).toHaveAttribute("data-angle", "0");
    expect(screen.getByTestId("x-axis")).toHaveAttribute("data-anchor", "middle");
    expect(screen.getByTestId("x-axis")).toHaveTextContent("");
    expect(screen.getByTestId("tooltip")).toHaveTextContent("1,234|riders|cloudy|riders");
    expect(screen.queryByTestId("label-list")).not.toBeInTheDocument();
    expect(screen.getByTestId("bar")).toHaveAttribute("data-fill", "#123456");
  });
});

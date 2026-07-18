import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DemandForecastCard } from "./demand-forecast-card";

describe("DemandForecastCard", () => {
  it("renders the forecast summary", () => {
    render(
      <DemandForecastCard
        stationName="W 21 St & 6 Ave"
        demandLevel="HIGH"
        departuresPerHour="45+ departures/hr"
        availability="Critical"
        rebalanceStatus="Required"
      />,
    );

    expect(screen.getByText("Demand Forecast")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "W 21 St & 6 Ave" })).toBeInTheDocument();
    expect(screen.getByText("HIGH")).toBeInTheDocument();
    expect(screen.getByText("45+ departures/hr")).toBeInTheDocument();
    expect(screen.getByText("Critical")).toBeInTheDocument();
    expect(screen.getByText("Required")).toBeInTheDocument();
  });
});
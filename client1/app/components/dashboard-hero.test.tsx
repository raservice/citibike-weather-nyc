import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import DashboardHero from "./dashboard-hero";

describe("DashboardHero", () => {
  it("renders the summary content and dashboard metrics", () => {
    render(
      <DashboardHero
        summary={{
          totalRidesLabel: "100,000",
          avgDurationLabel: "12.3 min",
          temperatureRangeLabel: "41°F - 77°F",
        }}
      />
    );

    expect(screen.getByRole("heading", { name: /nyc citibike ridership insights/i })).toBeInTheDocument();
    expect(screen.getByText("Dashboard Summary")).toBeInTheDocument();
    expect(screen.getByText("100,000")).toBeInTheDocument();
    expect(screen.getByText("12.3 min")).toBeInTheDocument();
    expect(screen.getByText("41°F - 77°F")).toBeInTheDocument();
  });
});
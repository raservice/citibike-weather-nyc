import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import DashboardHero from "./dashboard-hero";

describe("DashboardHero", () => {
  it("renders the summary content and dashboard metrics", () => {
    render(<DashboardHero />);

    expect(screen.getByRole("heading", { name: /nyc citibike ridership insights/i })).toBeInTheDocument();
    expect(screen.getByText("Dashboard Summary")).toBeInTheDocument();
    expect(screen.getByText("124,592")).toBeInTheDocument();
    expect(screen.getByText("14.2 min")).toBeInTheDocument();
    expect(screen.getByText("58°F - 72°F")).toBeInTheDocument();
  });
});
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Header from "./header";

describe("Header", () => {
  it("renders navigation links and the group label", () => {
    render(<Header active="station-forecast" />);

    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", "/dashboard");
    expect(screen.getByRole("link", { name: "Station Demand" })).toHaveAttribute("href", "/station-demand");
    expect(screen.getByRole("link", { name: "Trip Planner" })).toHaveAttribute("href", "/trip-planner");
    expect(screen.getByText("Group 10")).toBeInTheDocument();
  });

  it("applies the active styling to the selected link", () => {
    render(<Header active="trip-planner" />);

    expect(screen.getByRole("link", { name: "Trip Planner" })).toHaveClass("text-sky-300");
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveClass("text-slate-200");
  });
});
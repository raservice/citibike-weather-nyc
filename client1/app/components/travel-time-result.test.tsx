import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TravelTimeResult } from "./travel-time-result";

describe("TravelTimeResult", () => {
  it("renders the estimated travel time", () => {
    render(<TravelTimeResult minutes={18} />);

    expect(screen.getByText("Estimated Time")).toBeInTheDocument();
    expect(screen.getByText("18 min")).toBeInTheDocument();
  });

  it("renders the default waiting state before an estimate is requested", () => {
    render(<TravelTimeResult minutes={0} />);

    expect(screen.getByText("Awaiting live estimate")).toBeInTheDocument();
    expect(
      screen.queryByText("No historical trip data found for this station pair. Try a more popular route.")
    ).not.toBeInTheDocument();
  });

  it("renders a no-estimate message when no historical route is available", () => {
    render(<TravelTimeResult minutes={0} noRouteFound />);

    expect(screen.getByText("No estimate available")).toBeInTheDocument();
    expect(
      screen.getByText("No historical trip data found for this station pair. Try a more popular route.")
    ).toBeInTheDocument();
  });
});
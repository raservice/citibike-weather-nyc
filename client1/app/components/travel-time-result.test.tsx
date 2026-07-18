import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TravelTimeResult } from "./travel-time-result";

describe("TravelTimeResult", () => {
  it("renders the estimated travel time", () => {
    render(<TravelTimeResult minutes={18} />);

    expect(screen.getByText("Estimated Time")).toBeInTheDocument();
    expect(screen.getByText("18 min")).toBeInTheDocument();
  });
});
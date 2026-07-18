import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import InsightBanner from "./insight-banner";

describe("InsightBanner", () => {
  it("renders the provided banner text", () => {
    render(<InsightBanner text="Weather trends are stable today." />);

    expect(screen.getByText("Weather trends are stable today.")).toBeInTheDocument();
  });
});
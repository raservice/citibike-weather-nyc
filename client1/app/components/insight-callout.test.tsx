import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InsightCallout } from "./insight-callout";

describe("InsightCallout", () => {
  it("renders title, text, and description when provided", () => {
    render(
      <InsightCallout
        title="Signal"
        text="Demand is elevated in Midtown."
        description="Historical departure volume rises before the evening rush."
      />,
    );

    expect(screen.getByText("Signal")).toBeInTheDocument();
    expect(screen.getByText("Demand is elevated in Midtown.")).toBeInTheDocument();
    expect(screen.getByText(/Historical departure volume rises/i)).toBeInTheDocument();
  });

  it("falls back to the default title", () => {
    render(<InsightCallout />);

    expect(screen.getByText("Insight")).toBeInTheDocument();
  });
});
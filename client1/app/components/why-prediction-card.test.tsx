import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WhyPredictionCard } from "./why-prediction-card";

describe("WhyPredictionCard", () => {
  it("renders each reason in the forecast explanation", () => {
    render(
      <WhyPredictionCard
        reasons={[
          {
            icon: "Weather:",
            title: "Clear Skies",
            description: "Visibility remains high.",
          },
          {
            icon: "Thermometer:",
            title: "Mild Temperature",
            description: "Cycling conditions are favorable.",
          },
        ]}
      />,
    );

    expect(screen.getByText("Why This Forecast?")).toBeInTheDocument();
    expect(screen.getByText("Clear Skies")).toBeInTheDocument();
    expect(screen.getByText("Visibility remains high.")).toBeInTheDocument();
    expect(screen.getByText("Mild Temperature")).toBeInTheDocument();
  });
});
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NetworkStatusMap } from "./network-status-map";

describe("NetworkStatusMap", () => {
  it("renders notices for all supported statuses", () => {
    render(
      <NetworkStatusMap
        nodes={[
          { name: "Station 1", status: "optimal" },
          { name: "Station 2", status: "watch" },
          { name: "Station 3", status: "critical" },
        ]}
      />,
    );

    expect(screen.getByText("Station 1")).toBeInTheDocument();
    expect(screen.getByText(/Low network demand at this station/i)).toBeInTheDocument();
    expect(screen.getByText(/Moderate network demand here/i)).toBeInTheDocument();
    expect(screen.getByText(/High network demand at this station/i)).toBeInTheDocument();
  });

  it("falls back when node data is incomplete", () => {
    render(<NetworkStatusMap nodes={[{}]} />);

    expect(screen.getByText("Station 1")).toBeInTheDocument();
    expect(screen.getByText(/Low network demand at this station/i)).toBeInTheDocument();
  });
});
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import StationForecastPage, { findStationByQuery } from "./page";
import { STATIONS } from "../lib/citibike-stations";

const exactStation = STATIONS.find((station) => station.name === "Cadman Plaza E & Tillary St") ?? STATIONS[0];
const partialStationToken = "cranberry";
const selectableStation = STATIONS.find((station) => station.name === "Cadman Plaza E & Tillary St") ?? STATIONS[1];

describe("findStationByQuery", () => {
  it("returns null for empty queries", () => {
    expect(findStationByQuery("   ")).toBeNull();
  });

  it("finds an exact station match regardless of case", () => {
    expect(findStationByQuery(exactStation.name.toLowerCase())?.name).toBe(exactStation.name);
  });

  it("finds a partial or tokenized match", () => {
    expect(findStationByQuery(partialStationToken)?.name).toContain("Cranberry");
  });
});

describe("StationForecastPage", () => {
  it("updates the forecast when a station is selected and analyzed", async () => {
    const user = userEvent.setup();

    render(<StationForecastPage />);

    await user.selectOptions(screen.getByRole("combobox"), selectableStation.name);
    await user.click(screen.getByRole("button", { name: "Analyze" }));

    expect(screen.getByRole("heading", { name: selectableStation.name })).toBeInTheDocument();
  });

  it("does not change the forecast when analyze is pressed with no selection", async () => {
    const user = userEvent.setup();

    render(<StationForecastPage />);
    await user.click(screen.getByRole("button", { name: "Analyze" }));

    expect(screen.getByRole("heading", { name: "W 21 St & 6 Ave" })).toBeInTheDocument();
  });
});
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import StationForecastPage from "./page";
import { findStationByQuery } from "./find-station-by-query";

const stations = [
  { id: "232", name: "Cadman Plaza E & Tillary St", lat: 40.69597683, lng: -73.99014892 },
  { id: "217", name: "Old Fulton St", lat: 40.70277159, lng: -73.99383605 },
  { id: "216", name: "Columbia Heights & Cranberry St", lat: 40.70037867, lng: -73.99548059 },
];

const partialStationToken = "cranberry";

function mockJsonResponse(body: unknown) {
  return Promise.resolve({
    ok: true,
    status: 200,
    statusText: "OK",
    json: async () => body,
  } as Response);
}

function createFetchStub(overrides?: {
  stations?: unknown;
  weatherSensitivity?: unknown;
  peakHours?: unknown;
  rideableType?: unknown;
  badWeatherDemand?: unknown;
  shouldThrow?: boolean;
}) {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);

    if (overrides?.shouldThrow) {
      throw new Error("backend unavailable");
    }

    if (url.includes("/stations/weather_sensitivity")) {
      return mockJsonResponse(
        overrides?.weatherSensitivity ?? [
          { station_name: "Cadman Plaza E & Tillary St", avg_rides_good_weather: 20, avg_rides_bad_weather: 10, ridership_drop: 10 },
        ]
      );
    }

    if (url.includes("/stations/peak_hours")) {
      return mockJsonResponse(
        overrides?.peakHours ?? [
          { station_name: "Cadman Plaza E & Tillary St", weather_type: "normal", departure_hour: 8, departures: 14 },
        ]
      );
    }

    if (url.includes("/trips/rideable_type_by_weather")) {
      return mockJsonResponse(
        overrides?.rideableType ?? [
          { weather_type: "normal", rideable_type: "classic_bike", total_trips: 5 },
        ]
      );
    }

    if (url.includes("/stations/bad_weather_demand")) {
      return mockJsonResponse(
        overrides?.badWeatherDemand ?? [
          { station_name: "Cadman Plaza E & Tillary St", bad_weather_days_above_average: 3 },
        ]
      );
    }

    if (url.includes("/stations")) {
      return mockJsonResponse(overrides?.stations ?? stations);
    }

    return mockJsonResponse([]);
  });
}

beforeEach(() => {
  vi.stubGlobal("fetch", createFetchStub());
});

describe("findStationByQuery", () => {
  it("returns null for empty queries", () => {
    expect(findStationByQuery("   ")).toBeNull();
  });

  it("finds an exact station match regardless of case", () => {
    expect(findStationByQuery(stations[0].name.toLowerCase(), stations)?.name).toBe(stations[0].name);
  });

  it("finds a partial or tokenized match", () => {
    expect(findStationByQuery(partialStationToken, stations)?.name).toContain("Cranberry");
  });
});

describe("StationForecastPage", () => {
  it("updates the forecast when a station is selected and analyzed", async () => {
    const user = userEvent.setup();

    render(<StationForecastPage />);

    await screen.findByRole("option", { name: stations[0].name });
    await user.selectOptions(screen.getByRole("combobox"), stations[0].name);
    await user.click(screen.getByRole("button", { name: "Analyze" }));

    expect(await screen.findByRole("heading", { level: 2, name: stations[0].name })).toBeInTheDocument();
  });

  it("shows placeholder forecast values when the selected station has no matching forecast rows", async () => {
    vi.stubGlobal(
      "fetch",
      createFetchStub({
        weatherSensitivity: [],
        peakHours: [],
      })
    );

    const user = userEvent.setup();

    render(<StationForecastPage />);

    await screen.findByRole("option", { name: stations[0].name });
    await user.selectOptions(screen.getByRole("combobox"), stations[0].name);
    await user.click(screen.getByRole("button", { name: "Analyze" }));

    expect(await screen.findByRole("heading", { level: 2, name: stations[0].name })).toBeInTheDocument();
    expect(screen.getAllByText("--").length).toBeGreaterThanOrEqual(3);
  });

  it("does not change the forecast when analyze is pressed with no selection", async () => {
    const user = userEvent.setup();

    render(<StationForecastPage />);
    await user.click(screen.getByRole("button", { name: "Analyze" }));

    expect(screen.getByRole("heading", { name: "Select a station to analyze" })).toBeInTheDocument();
  });

  it("renders a high-demand forecast when backend reports severe weather sensitivity", async () => {
    vi.stubGlobal(
      "fetch",
      createFetchStub({
        weatherSensitivity: [{ station_name: "Cadman Plaza E & Tillary St", avg_rides_good_weather: 20, avg_rides_bad_weather: 10, ridership_drop: 40 }],
        peakHours: [{ station_name: "Cadman Plaza E & Tillary St", weather_type: "snow", departure_hour: 8, departures: 20 }],
      })
    );

    const user = userEvent.setup();

    render(<StationForecastPage />);

    await screen.findByRole("option", { name: stations[0].name });
    await user.selectOptions(screen.getByRole("combobox"), stations[0].name);
    await user.click(screen.getByRole("button", { name: "Analyze" }));

    await waitFor(() => {
      expect(screen.getByText("HIGH")).toBeInTheDocument();
    });
    expect(await screen.findByText("Critical")).toBeInTheDocument();
    expect(await screen.findByText("Required")).toBeInTheDocument();
  });

  it("renders a moderate-demand forecast when backend reports moderate weather sensitivity", async () => {
    vi.stubGlobal(
      "fetch",
      createFetchStub({
        weatherSensitivity: [{ station_name: "Cadman Plaza E & Tillary St", avg_rides_good_weather: 20, avg_rides_bad_weather: 10, ridership_drop: 25 }],
      })
    );

    const user = userEvent.setup();

    render(<StationForecastPage />);

    await screen.findByRole("option", { name: stations[0].name });
    await user.selectOptions(screen.getByRole("combobox"), stations[0].name);
    await user.click(screen.getByRole("button", { name: "Analyze" }));

    await waitFor(() => {
      expect(screen.getByText("MODERATE")).toBeInTheDocument();
    });
    expect(await screen.findByText("Tight")).toBeInTheDocument();
    expect(await screen.findByText("Recommended")).toBeInTheDocument();
  });

  it("shows stable guidance when peak-hour data is missing", async () => {
    vi.stubGlobal(
      "fetch",
      createFetchStub({
        weatherSensitivity: [{ station_name: "Cadman Plaza E & Tillary St", avg_rides_good_weather: 20, avg_rides_bad_weather: 10, ridership_drop: 12 }],
        peakHours: [],
      })
    );

    const user = userEvent.setup();

    render(<StationForecastPage />);

    await screen.findByRole("option", { name: stations[0].name });
    await user.selectOptions(screen.getByRole("combobox"), stations[0].name);
    await user.click(screen.getByRole("button", { name: "Analyze" }));

    await waitFor(() => {
      expect(screen.getByText("STABLE")).toBeInTheDocument();
    });

    const availabilityLabel = screen.getByText("Availability");
    const availabilityBlock = availabilityLabel.closest("div");

    expect(availabilityBlock).not.toBeNull();
    expect(within(availabilityBlock as HTMLElement).getByText(/^Stable$/)).toBeInTheDocument();
  });

  it("shows a stable forecast when only peak-hour data exists", async () => {
    vi.stubGlobal(
      "fetch",
      createFetchStub({
        weatherSensitivity: [],
        peakHours: [{ station_name: "Cadman Plaza E & Tillary St", weather_type: "normal", departure_hour: 8, departures: 14 }],
      })
    );

    const user = userEvent.setup();

    render(<StationForecastPage />);

    await screen.findByRole("option", { name: stations[0].name });
    await user.selectOptions(screen.getByRole("combobox"), stations[0].name);
    await user.click(screen.getByRole("button", { name: "Analyze" }));

    expect(await screen.findByRole("heading", { level: 2, name: stations[0].name })).toBeInTheDocument();
    expect(screen.getByText("14 departures/hr")).toBeInTheDocument();
    expect(screen.getByText("STABLE")).toBeInTheDocument();
  });

  it("shows fallback messaging when backend requests fail", async () => {
    vi.stubGlobal("fetch", createFetchStub({ shouldThrow: true }));

    render(<StationForecastPage />);

    expect(await screen.findByText(/No bad-weather-demand data is available/i)).toBeInTheDocument();
    expect(await screen.findByText(/No rideable-type distribution data is available/i)).toBeInTheDocument();
  });
});

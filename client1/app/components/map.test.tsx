import { describe, expect, it } from "vitest";
import { getVisiblePois } from "./map";

describe("getVisiblePois", () => {
  it("returns only the selected start and destination stations", () => {
    const stations = [
      { id: "1", name: "Central Park", lat: 40.77, lng: -73.97 },
      { id: "2", name: "Union Square", lat: 40.74, lng: -73.99 },
      { id: "3", name: "Brooklyn Bridge", lat: 40.70, lng: -73.99 },
    ];

    expect(getVisiblePois(stations, "Union Square", "Brooklyn Bridge")).toEqual([
      { key: "2", name: "Union Square", location: { lat: 40.74, lng: -73.99 } },
      { key: "3", name: "Brooklyn Bridge", location: { lat: 40.70, lng: -73.99 } },
    ]);
  });

  it("returns no points when nothing has been chosen yet", () => {
    const stations = [
      { id: "1", name: "Central Park", lat: 40.77, lng: -73.97 },
    ];

    expect(getVisiblePois(stations, "", "")).toEqual([]);
  });
});

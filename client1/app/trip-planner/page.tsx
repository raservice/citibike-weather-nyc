"use client";

import React, { useState } from "react";
import Header from "../components/header";
import { TripPlannerForm } from "../components/plan-trip";
import { TravelTimeResult } from "../components/travel-time-result";
import { NYC_STATIONS, RouteMap } from "../components/map";
import { InsightCallout } from "../components/insight-callout";
import type { Station, TripEstimate, WeatherCondition } from "../types";

const STATIONS: Station[] = NYC_STATIONS.map((station) => ({
  id: station.id,
  name: station.name,
  lat: station.lat,
  lng: station.lon,
}));

const DEFAULT_START_STATION_ID = STATIONS[0]?.id ?? "";
const DEFAULT_DESTINATION_STATION_ID = STATIONS[1]?.id ?? DEFAULT_START_STATION_ID;

// Bounding box for Manhattan (approx). Used to convert lat/lng -> percent X/Y for SVG map projection.
const MANHATTAN_BOUNDS = {
  minLat: 40.700292,
  maxLat: 40.880066,
  minLng: -74.018836,
  maxLng: -73.907000,
};

function latLngToPercent(lat?: number, lng?: number) {
  if (lat === undefined || lng === undefined) return null;
  const { minLat, maxLat, minLng, maxLng } = MANHATTAN_BOUNDS;
  const x = ((lng - minLng) / (maxLng - minLng)) * 100;
  // invert latitude to SVG Y coordinate (top=0)
  const y = (1 - (lat - minLat) / (maxLat - minLat)) * 100;
  return { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) };
}

function buildRoutePoints(start: Station | undefined, destination: Station | undefined) {
  if (!start || !destination) return [];

  // prefer lat/lng projection if available
  const startPct = latLngToPercent(start.lat, start.lng);
  const destPct = latLngToPercent(destination.lat, destination.lng);

  if (startPct && destPct) {
    return [startPct, { x: startPct.x, y: destPct.y }, destPct];
  }

  // fallback to explicit x/y
  return [
    { x: start.x ?? 10, y: start.y ?? 80 },
    { x: start.x ?? 10, y: destination.y ?? 20 },
    { x: destination.x ?? 80, y: destination.y ?? 20 },
  ];
}

export function TripPlannerPage() {
  const [startStationId, setStartStationId] = useState(DEFAULT_START_STATION_ID);
  const [destinationStationId, setDestinationStationId] = useState(DEFAULT_DESTINATION_STATION_ID);
  const [dateTime, setDateTime] = useState("2024-11-20T08:00");
  const [condition, setCondition] = useState<WeatherCondition>("Moderate Rain");
  const [estimate, setEstimate] = useState<TripEstimate>({
    minutes: 18,
    startStation: DEFAULT_START_STATION_ID ? STATIONS.find((station) => station.id === DEFAULT_START_STATION_ID)?.name ?? "" : "",
    destinationStation: DEFAULT_DESTINATION_STATION_ID ? STATIONS.find((station) => station.id === DEFAULT_DESTINATION_STATION_ID)?.name ?? "" : "",
    condition,
  });

  function handleEstimate() {
    const start = STATIONS.find((s) => s.id === startStationId);
    const destination = STATIONS.find((s) => s.id === destinationStationId);
    // Placeholder estimate logic - replace with a real routing/forecast API call.
    const baseMinutes = 18;
    const weatherPenalty = condition === "Heavy Rain" ? 9 : condition === "Moderate Rain" ? 6.5 : condition === "Light Rain" ? 3 : 0;
    setEstimate({
      minutes: Math.round((baseMinutes + weatherPenalty) * 10) / 10,
      startStation: start?.name ?? "",
      destinationStation: destination?.name ?? "",
      condition,
    });
  }

  const startStation = STATIONS.find((station) => station.id === startStationId);
  const destinationStation = STATIONS.find((station) => station.id === destinationStationId);
  const routePoints = buildRoutePoints(startStation, destinationStation);

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-slate-100">
      <Header active="trip-planner" />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[380px_1fr]">
          <div className="flex flex-col gap-6">
          <TripPlannerForm
            stations={STATIONS}
            startStationId={startStationId}
            destinationStationId={destinationStationId}
            dateTime={dateTime}
            condition={condition}
            onStartStationChange={setStartStationId}
            onDestinationStationChange={setDestinationStationId}
            onDateTimeChange={setDateTime}
            onConditionChange={(value) => setCondition(value)}
            onEstimate={handleEstimate}
          />

          <InsightCallout
            title="Recommendation"
            description={`For the ${startStation?.name ?? estimate.startStation} to ${destinationStation?.name ?? estimate.destinationStation} route, historical Citi Bike data suggests a ${estimate.minutes}minute trip in ${condition.toLowerCase()} conditions. Similar routes have typically seen a 10-20% increase in travel time and heavier station demand at peak departure times, so allow extra buffer for this weather profile.`}
          />
        </div>

          <div className="flex flex-col gap-6">
            <TravelTimeResult minutes={estimate.minutes} />
            <RouteMap
              startLabel={estimate.startStation}
              destinationLabel={estimate.destinationStation}
              pathPoints={routePoints}
              note={`Weather: ${condition}`}
            />
          </div>
        </div>
      </main>

    </div>
  );
}

export default TripPlannerPage;
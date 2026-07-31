"use client";

import React, { useEffect, useMemo, useState } from "react";
import Header from "../components/header";
import { TripPlannerForm } from "../components/plan-trip";
import { TravelTimeResult } from "../components/travel-time-result";
import { RouteMap } from "../components/map";
import { InsightCallout } from "../components/insight-callout";
import { getCitiBikeStations, type CitiBikeStation } from "../lib/citibike-stations";
import { getTripEstimate } from "../lib/server-api";
import type { TripEstimate } from "../types";

const DEFAULT_ESTIMATE: TripEstimate = {
  minutes: 0,
  startStation: "",
  destinationStation: "",
  condition: "Clear Sky",
};

function formatDateTimeLocal(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export default function TripPlannerPage() {
  const [stations, setStations] = useState<CitiBikeStation[]>([]);
  const [startStationId, setStartStationId] = useState("");
  const [destinationStationId, setDestinationStationId] = useState("");
  const [dateTime, setDateTime] = useState(() => formatDateTimeLocal(new Date()));
  const [estimate, setEstimate] = useState<TripEstimate>(DEFAULT_ESTIMATE);
  const [estimateDetails, setEstimateDetails] = useState<{
    tripCount: number;
    medianMinutes: number;
    goodWeatherAvgMinutes: number;
    badWeatherAvgMinutes: number;
  } | null>(null);

  useEffect(() => {
    let active = true;

    getCitiBikeStations()
      .then((data) => {
        if (!active) {
          return;
        }

        setStations(data);
        setStartStationId((current) => current || data[0]?.id || "");
        setDestinationStationId((current) => current || data[1]?.id || data[0]?.id || "");
      })
      .catch(() => {
        if (active) {
          setStations([]);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const startStation = useMemo(
    () => stations.find((station) => station.id === startStationId),
    [startStationId, stations]
  );

  const destinationStation = useMemo(
    () => stations.find((station) => station.id === destinationStationId),
    [destinationStationId, stations]
  );

  const stationOptions = useMemo(
    () => stations.slice().sort((a, b) => a.name.localeCompare(b.name)),
    [stations]
  );

  async function handleEstimate() {
    if (!startStationId || !destinationStationId) {
      return;
    }

    const selectedDeparture = new Date(dateTime);
    const departureHour = Number.isNaN(selectedDeparture.getTime())
      ? 0
      : selectedDeparture.getHours();

    try {
      const result = await getTripEstimate({
        startStationId,
        endStationId: destinationStationId,
        departureHour,
      });

      const tripCount = Number(result.trip_count) || 0;
      const avgDurationMinutes = Number(result.avg_duration_minutes) || 0;
      const goodWeatherAvgMinutes = Number(result.good_weather_avg_minutes) || 0;
      const badWeatherAvgMinutes = Number(result.bad_weather_avg_minutes) || 0;

      const weatherDelayDelta = badWeatherAvgMinutes - goodWeatherAvgMinutes;
      const condition =
        weatherDelayDelta >= 5
          ? "Heavy Rain"
          : weatherDelayDelta >= 2
            ? "Moderate Rain"
            : weatherDelayDelta > 0
              ? "Light Rain"
              : "Clear Sky";

      setEstimate({
        minutes: avgDurationMinutes,
        startStation: startStation?.name ?? "",
        destinationStation: destinationStation?.name ?? "",
        condition,
      });
      setEstimateDetails({
        tripCount,
        medianMinutes: Number(result.median_duration_minutes) || 0,
        goodWeatherAvgMinutes,
        badWeatherAvgMinutes,
      });
    } catch {
      setEstimate(DEFAULT_ESTIMATE);
      setEstimateDetails(null);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-slate-100">
      <Header active="trip-planner" />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[380px_1fr]">
          <div className="flex flex-col gap-6">
          <TripPlannerForm
            stations={stationOptions}
            startStationId={startStationId}
            destinationStationId={destinationStationId}
            dateTime={dateTime}
            onStartStationChange={setStartStationId}
            onDestinationStationChange={setDestinationStationId}
            onDateTimeChange={setDateTime}
            onEstimate={handleEstimate}
          />

          <InsightCallout
            title="Recommendation"
            description={estimate.minutes > 0
              ? `For the ${startStation?.name ?? estimate.startStation} to ${destinationStation?.name ?? estimate.destinationStation} route, the live backend estimate is ${estimate.minutes} minutes based on ${estimateDetails?.tripCount ?? 0} matching historical trips near the selected departure hour. The median duration is ${estimateDetails?.medianMinutes?.toFixed(1) ?? "0.0"} minutes, with good-weather trips averaging ${estimateDetails?.goodWeatherAvgMinutes?.toFixed(1) ?? "0.0"} minutes and bad-weather trips averaging ${estimateDetails?.badWeatherAvgMinutes?.toFixed(1) ?? "0.0"} minutes.`
              : "Choose two stations and estimate a route to pull a live backend prediction from the database."}
          />
        </div>

          <div className="flex flex-col gap-6">
            <TravelTimeResult minutes={estimate.minutes} />
            <RouteMap
              startLabel={startStation?.name ?? ""}
              destinationLabel={destinationStation?.name ?? ""}
              note={startStation && destinationStation
                ? `Selected route from ${startStation.name} to ${destinationStation.name}`
                : "Choose two stations to display them on the map"}
            />
          </div>
        </div>
      </main>

    </div>
  );
}


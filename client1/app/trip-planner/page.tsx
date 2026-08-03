"use client";

import React, { useEffect, useMemo, useState } from "react";
import Header from "../components/header";
import { TripPlannerForm } from "../components/plan-trip";
import { TravelTimeResult } from "../components/travel-time-result";
import { RouteMap } from "../components/map";
import { InsightCallout } from "../components/insight-callout";
import { getCitiBikeStations, type CitiBikeStation } from "../lib/citibike-stations";
import { getPopularRoutes, getRouteWeatherImpact } from "../lib/server-api";
import type { TripEstimate } from "../types";

const DEFAULT_ESTIMATE: TripEstimate = {
  minutes: 0,
  startStation: "",
  destinationStation: "",
  condition: "Clear Sky",
};

export default function TripPlannerPage() {
  const [stations, setStations] = useState<CitiBikeStation[]>([]);
  const [startStationId, setStartStationId] = useState("");
  const [destinationStationId, setDestinationStationId] = useState("");
  const [estimate, setEstimate] = useState<TripEstimate>(DEFAULT_ESTIMATE);
  const [estimateDetails, setEstimateDetails] = useState<{
    tripCount: number;
    medianMinutes: number;
    goodWeatherAvgMinutes: number;
    badWeatherAvgMinutes: number;
  } | null>(null);
  const [noRouteFound, setNoRouteFound] = useState(false);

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

  useEffect(() => {
    setNoRouteFound(false);
  }, [startStationId, destinationStationId]);

  async function handleEstimate() {
    if (!startStationId || !destinationStationId) {
      return;
    }

    try {
      setNoRouteFound(false);

      const [popularRoutes, weatherImpact] = await Promise.all([
        getPopularRoutes(500),
        getRouteWeatherImpact(500),
      ]);

      const routeStats = popularRoutes.find(
        (r) => r.start_station_id === startStationId && r.end_station_id === destinationStationId
      );
      const weatherStats = weatherImpact.find(
        (r) => r.start_station_id === startStationId && r.end_station_id === destinationStationId
      );

      if (!routeStats) {
        setEstimate({
          ...DEFAULT_ESTIMATE,
          startStation: startStation?.name ?? "",
          destinationStation: destinationStation?.name ?? "",
        });
        setEstimateDetails(null);
        setNoRouteFound(true);
        return;
      }

      const avgDurationMinutes = Number(routeStats.avg_duration_minutes) || 0;
      const goodWeatherAvgMinutes = Number(weatherStats?.good_weather_avg_minutes) || 0;
      const badWeatherAvgMinutes = Number(weatherStats?.bad_weather_avg_minutes) || 0;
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
        tripCount: Number(routeStats.trip_count) || 0,
        medianMinutes: Number(routeStats.median_duration_minutes) || 0,
        goodWeatherAvgMinutes,
        badWeatherAvgMinutes,
      });
    } catch (error) {
      console.error("Error estimating trip:", error);
      setEstimate(DEFAULT_ESTIMATE);
      setEstimateDetails(null);
      setNoRouteFound(false);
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
              onStartStationChange={setStartStationId}
              onDestinationStationChange={setDestinationStationId}
              onEstimate={handleEstimate}
            />

            <InsightCallout
              title="Recommendation"
              description={estimate.minutes > 0
                ? `For the ${startStation?.name ?? estimate.startStation} → ${destinationStation?.name ?? estimate.destinationStation} route, the historical average is ${estimate.minutes} min across ${estimateDetails?.tripCount?.toLocaleString() ?? 0} trips (median ${estimateDetails?.medianMinutes?.toFixed(1) ?? "0.0"} min). Good-weather avg: ${estimateDetails?.goodWeatherAvgMinutes?.toFixed(1) ?? "—"} min · Bad-weather avg: ${estimateDetails?.badWeatherAvgMinutes?.toFixed(1) ?? "—"} min.`
                : noRouteFound
                  ? "This station pair does not have enough historical trips in the current dataset. Try a busier route or a nearby hub station."
                  : "Choose two stations and click Estimate Trip Time to see historical averages."}
            />
          </div>

          <div className="flex flex-col gap-6">
            <TravelTimeResult minutes={estimate.minutes} noRouteFound={noRouteFound} />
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


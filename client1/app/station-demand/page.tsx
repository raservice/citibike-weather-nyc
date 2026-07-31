"use client";

import React, { useEffect, useMemo, useState } from "react";
import Header from "../components/header";
import { StationIntelligenceHero } from "../components/station-intelligence-hero";
import { DemandForecastCard } from "../components/demand-forecast-card";
import BarGraph from "../components/bar-graph";
import Section from "../components/section";
import { NetworkStatusMap } from "../components/network-status-map";
import { getCitiBikeStations, type CitiBikeStation } from "../lib/citibike-stations";
import { findStationByQuery } from "./find-station-by-query";
import {
  getBadWeatherDemand,
  getPeakHoursByWeather,
  getRideableTypeByWeather,
  getWeatherSensitivity,
} from "../lib/server-api";
import type {
  BadWeatherDemandRow,
  PeakHourRow,
  RideableTypeByWeatherRow,
  StationForecastData,
  WeatherSensitivityRow,
} from "../types";

const DEFAULT_FORECAST: StationForecastData = {
  stationName: "Select a station to analyze",
  demandLevel: "--",
  departuresPerHour: "--",
  availability: "--",
  rebalanceStatus: "--",
  reasons: [],
};

type NetworkNodeStatus = "optimal" | "watch" | "critical";

type NetworkNode = {
  name: string;
  status: NetworkNodeStatus;
  x: number;
  y: number;
};

const DEFAULT_NETWORK_NODES: NetworkNode[] = [];

function normalizeWeatherType(weatherType: string) {
  if (weatherType === "snow") return "Snow";
  if (weatherType === "rain") return "Rain";
  if (weatherType === "cold") return "Cold";
  if (weatherType === "windy") return "Windy";
  return "Normal";
}

function buildNetworkNodesFromSensitivity(rows: WeatherSensitivityRow[]): NetworkNode[] {
  if (!rows.length) return DEFAULT_NETWORK_NODES;

  return rows.slice(0, 7).map((row, index) => ({
    name: row.station_name,
    status: row.ridership_drop >= 35 ? "critical" : row.ridership_drop >= 20 ? "watch" : "optimal",
    x: [22, 38, 55, 62, 74, 80, 45][index],
    y: [30, 55, 25, 60, 42, 20, 75][index],
  }));
}

function buildForecast(
  stationName: string,
  sensitivityRows: WeatherSensitivityRow[],
  peakRows: PeakHourRow[]
): StationForecastData {
  const stationSensitivity = sensitivityRows.find((row) => row.station_name === stationName);
  const stationPeakRows = peakRows
    .filter((row) => row.station_name === stationName)
    .sort((a, b) => b.departures - a.departures);
  const topPeak = stationPeakRows[0];

  if (!stationSensitivity && !topPeak) {
    return { ...DEFAULT_FORECAST, stationName };
  }

  const ridershipDrop = stationSensitivity?.ridership_drop ?? 0;
  const demandLevel = ridershipDrop >= 35 ? "HIGH" : ridershipDrop >= 20 ? "MODERATE" : "STABLE";
  const departuresPerHour = topPeak ? `${topPeak.departures} departures/hr` : "Data unavailable";
  const availability = ridershipDrop >= 35 ? "Critical" : ridershipDrop >= 20 ? "Tight" : "Stable";
  const rebalanceStatus = ridershipDrop >= 35 ? "Required" : ridershipDrop >= 20 ? "Recommended" : "Monitor";

  const reasons = [
    {
      icon: "Weather:",
      title: `${normalizeWeatherType(topPeak?.weather_type ?? "normal")} demand pattern`,
      description: topPeak
        ? `Peak departures are around ${topPeak.departure_hour}:00 with ${topPeak.departures} rides in that hour.`
        : "Peak-hour weather data is not currently available for this station.",
    },
    {
      icon: "Trend:",
      title: "Ridership sensitivity to weather",
      description: stationSensitivity
        ? `Average departures drop by ${ridershipDrop.toFixed(2)} from good-weather to bad-weather days.`
        : "Historical weather sensitivity data is not currently available for this station.",
    },
  ];

  return {
    stationName,
    demandLevel,
    departuresPerHour,
    availability,
    rebalanceStatus,
    reasons,
  };
}

export default function StationForecastPage() {
  const [query, setQuery] = useState("");
  const [stations, setStations] = useState<CitiBikeStation[]>([]);
  const [forecast, setForecast] = useState<StationForecastData>(DEFAULT_FORECAST);
  const [weatherSensitivityRows, setWeatherSensitivityRows] = useState<WeatherSensitivityRow[]>([]);
  const [peakHourRows, setPeakHourRows] = useState<PeakHourRow[]>([]);
  const [rideableTypeRows, setRideableTypeRows] = useState<RideableTypeByWeatherRow[]>([]);
  const [badWeatherDemandRows, setBadWeatherDemandRows] = useState<BadWeatherDemandRow[]>([]);
  const [networkNodes, setNetworkNodes] = useState<NetworkNode[]>(DEFAULT_NETWORK_NODES);

  useEffect(() => {
    let isActive = true;

    Promise.all([
      getCitiBikeStations(),
      getWeatherSensitivity(),
      getPeakHoursByWeather(),
      getRideableTypeByWeather(),
      getBadWeatherDemand(10),
    ])
      .then(([stationRows, sensitivityRows, peakRows, rideableRows, badWeatherRows]) => {
        if (!isActive) return;
        setStations(stationRows);
        setWeatherSensitivityRows(sensitivityRows);
        setPeakHourRows(peakRows);
        setRideableTypeRows(rideableRows);
        setBadWeatherDemandRows(badWeatherRows);
        setNetworkNodes(buildNetworkNodesFromSensitivity(sensitivityRows));
      })
      .catch(() => {
        if (!isActive) return;
        setStations([]);
        setRideableTypeRows([]);
        setBadWeatherDemandRows([]);
        setNetworkNodes(DEFAULT_NETWORK_NODES);
      });

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setForecast(DEFAULT_FORECAST);
      return;
    }

    const match = findStationByQuery(query, stations);
    const stationName = match?.name ?? query.trim();
    setForecast(buildForecast(stationName, weatherSensitivityRows, peakHourRows));
  }, [query, stations, weatherSensitivityRows, peakHourRows]);

  function handleAnalyze() {
    if (!query.trim()) return;

    const match = findStationByQuery(query, stations);
    const stationName = match?.name ?? query.trim();

    if (match) {
      setQuery(stationName);
    }

    setForecast(buildForecast(stationName, weatherSensitivityRows, peakHourRows));
  }

  const stationNames = useMemo(
    () => stations.map((station) => station.name).sort((a, b) => a.localeCompare(b)),
    [stations]
  );

  const rideableTypeChartData = useMemo(() => {
    if (!rideableTypeRows.length) {
      return [];
    }

    const totalsByType = rideableTypeRows.reduce<Record<string, number>>((acc, row) => {
      const type = row.rideable_type;
      const trips = Number(row.total_trips);
      acc[type] = (acc[type] ?? 0) + trips;
      return acc;
    }, {});

    return Object.entries(totalsByType)
      .map(([rideableType, totalTrips]) => ({
        rideableType,
        totalTrips,
      }))
      .sort((a, b) => b.totalTrips - a.totalTrips);
  }, [rideableTypeRows]);

  const badWeatherDemandChartData = useMemo(() => {
    return badWeatherDemandRows
      .slice()
      .sort((a, b) => Number(b.bad_weather_days_above_average) - Number(a.bad_weather_days_above_average))
      .slice(0, 10)
      .map((row) => ({
        station: row.station_name,
        badWeatherDays: Number(row.bad_weather_days_above_average),
      }));
  }, [badWeatherDemandRows]);

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-slate-100">
      <Header active="station-forecast" />

      <main className="flex flex-1 flex-col gap-6 px-4 sm:px-6 lg:px-12 py-6 max-w-7xl mx-auto w-full">
        <StationIntelligenceHero
          query={query}
          stations={stationNames}
          onQueryChange={setQuery}
          onAnalyze={handleAnalyze}
        />

        <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <div className="grid gap-6">
            <DemandForecastCard
              stationName={forecast.stationName}
              demandLevel={forecast.demandLevel}
              departuresPerHour={forecast.departuresPerHour}
              availability={forecast.availability}
              rebalanceStatus={forecast.rebalanceStatus}
            />
            <NetworkStatusMap nodes={networkNodes} />

            <Section title="Stations With Above-Normal Demand on Bad-Weather Days">
              {badWeatherDemandChartData.length ? (
                <BarGraph
                  data={badWeatherDemandChartData}
                  xKey="station"
                  yKey="badWeatherDays"
                  barColor="#EF4444"
                  xAxisLabel="Station"
                  yAxisLabel="Bad-Weather Days Above Average"
                  xTickAngle={-20}
                />
              ) : (
                <p className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 text-sm text-slate-300">
                  No bad-weather-demand data is available from the backend right now.
                </p>
              )}
            </Section>
          </div>

          <Section title="Rideable Type Usage Across Weather">
            {rideableTypeChartData.length ? (
              <BarGraph
                data={rideableTypeChartData}
                xKey="rideableType"
                yKey="totalTrips"
                barColor="#22C55E"
                xAxisLabel="Rideable Type"
                yAxisLabel="Total Trips"
              />
            ) : (
              <p className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 text-sm text-slate-300">
                No rideable-type distribution data is available from the backend right now.
              </p>
            )}
          </Section>
        </div>
      </main>

    </div>
  );
}


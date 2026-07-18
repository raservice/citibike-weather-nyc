"use client";

import React, { useMemo, useState } from "react";
import Header from "../components/header";
import { StationIntelligenceHero } from "../components/station-intelligence-hero";
import { DemandForecastCard } from "../components/demand-forecast-card";
import { WhyPredictionCard } from "../components/why-prediction-card";
import { NetworkStatusMap } from "../components/network-status-map";
import { STATIONS } from "../lib/citibike-stations";
import type { StationForecastData } from "../types";

const DEFAULT_FORECAST: StationForecastData = {
  stationName: "W 21 St & 6 Ave",
  demandLevel: "HIGH",
  departuresPerHour: "45+ departures/hr",
  availability: "Critical",
  rebalanceStatus: "Required",
  reasons: [
    {
      icon: "Thermometer: ",
      title: "Mild Temperature (72\u00B0F)",
      description: "Mockup : Ideal cycling conditions historically increase demand by 28% compared to the daily average.",
    },
    {
      icon: "Weather: ",
      title: "Clear Skies",
      description: "Mockup : Visibility remains at 10 miles. Zero precipitation expected during evening rush hours.",
    }
  ],
};

type NetworkNodeStatus = "optimal" | "watch" | "critical";

type NetworkNode = {
  name: string;
  status: NetworkNodeStatus;
  x: number;
  y: number;
};

const NETWORK_NODES: NetworkNode[] = STATIONS.slice(0, 7).map((station, index) => ({
  name: station.name,
  status: index === 4 ? "critical" : index === 2 ? "watch" : "optimal",
  x: [22, 38, 55, 62, 74, 80, 45][index],
  y: [30, 55, 25, 60, 42, 20, 75][index],
}));

function findStationByQuery(query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;

  const exactMatch = STATIONS.find((station) => station.name.toLowerCase() === normalized);
  if (exactMatch) return exactMatch;

  const containsMatch = STATIONS.find((station) => station.name.toLowerCase().includes(normalized));
  if (containsMatch) return containsMatch;

  const tokens = normalized.split(/\s+/).filter(Boolean);
  if (!tokens.length) return null;

  let bestMatch: typeof STATIONS[number] | null = null;
  let bestScore = -1;

  for (const station of STATIONS) {
    const nameLower = station.name.toLowerCase();
    const score = tokens.reduce((count, token) => count + (nameLower.includes(token) ? 1 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      bestMatch = station;
    }
  }

  return bestScore > 0 ? bestMatch : null;
}

export { findStationByQuery };

export function StationForecastPage() {
  const [query, setQuery] = useState("");
  const [forecast, setForecast] = useState<StationForecastData>(DEFAULT_FORECAST);

  function handleAnalyze() {
    if (!query.trim()) return;

    const match = findStationByQuery(query);
    const stationName = match?.name ?? query.trim();

    if (match) {
      setQuery(stationName);
    }

    setForecast({ ...DEFAULT_FORECAST, stationName });
  }

  const stationNames = useMemo(
    () => STATIONS.map((station) => station.name).sort((a, b) => a.localeCompare(b)),
    []
  );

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
            <NetworkStatusMap nodes={NETWORK_NODES} />
          </div>
          <WhyPredictionCard reasons={forecast.reasons} />
        </div>
      </main>

    </div>
  );
}

export default StationForecastPage;
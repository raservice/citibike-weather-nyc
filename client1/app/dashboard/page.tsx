"use client";

import { useEffect, useMemo, useState } from "react";
import Header from "../components/header";
import DashboardHero from "../components/dashboard-hero";
import BarGraph from "../components/bar-graph";
import Section from "../components/section";
import {
  getDurationByTempBand,
  getHourlyPattern,
  getMonthlySummary,
  getPopularRoutes,
  getRiderBehaviorByWeather,
  getRouteWeatherImpact,
} from "../lib/server-api";
import type {
  DurationByTempBandRow,
  HourlyPatternRow,
  MonthlySummaryRow,
  PopularRouteRow,
  RiderBehaviorByWeatherRow,
  RouteWeatherImpactRow,
} from "../types";

function formatWholeNumber(value: number | null) {
  if (value === null || Number.isNaN(value)) {
    return "--";
  }
  return Math.round(value).toLocaleString("en-US");
}

export default function Dashboard() {
  const [durationRows, setDurationRows] = useState<DurationByTempBandRow[]>([]);
  const [routeImpactRows, setRouteImpactRows] = useState<RouteWeatherImpactRow[]>([]);
  const [monthlyRows, setMonthlyRows] = useState<MonthlySummaryRow[]>([]);
  const [popularRouteRows, setPopularRouteRows] = useState<PopularRouteRow[]>([]);
  const [riderBehaviorRows, setRiderBehaviorRows] = useState<RiderBehaviorByWeatherRow[]>([]);
  const [hourlyRows, setHourlyRows] = useState<HourlyPatternRow[]>([]);

  useEffect(() => {
    let isActive = true;

    Promise.allSettled([
      getDurationByTempBand(),
      getRouteWeatherImpact(),
      getMonthlySummary(),
      getPopularRoutes(8),
      getRiderBehaviorByWeather(),
      getHourlyPattern(),
    ]).then((results) => {
      if (!isActive) {
        return;
      }

      const durationResult = results[0];
      if (durationResult.status === "fulfilled") {
        setDurationRows(durationResult.value);
      } else {
        setDurationRows([]);
      }

      const routeImpactResult = results[1];
      if (routeImpactResult.status === "fulfilled") {
        setRouteImpactRows(routeImpactResult.value);
      } else {
        setRouteImpactRows([]);
      }

      const monthlyResult = results[2];
      if (monthlyResult.status === "fulfilled") {
        setMonthlyRows(monthlyResult.value);
      } else {
        setMonthlyRows([]);
      }

      const popularRoutesResult = results[3];
      if (popularRoutesResult.status === "fulfilled") {
        setPopularRouteRows(popularRoutesResult.value);
      } else {
        setPopularRouteRows([]);
      }

      const riderBehaviorResult = results[4];
      if (riderBehaviorResult.status === "fulfilled") {
        setRiderBehaviorRows(riderBehaviorResult.value);
      } else {
        setRiderBehaviorRows([]);
      }

      const hourlyResult = results[5];
      if (hourlyResult.status === "fulfilled") {
        setHourlyRows(hourlyResult.value);
      } else {
        setHourlyRows([]);
      }
    });

    return () => {
      isActive = false;
    };
  }, []);

  const durationByTempData = useMemo(() => {
    return durationRows
      .slice()
      .sort((a, b) => a.temp_band - b.temp_band)
      .map((row) => ({
      tempBandLabel: `${row.temp_band}-${row.temp_band + 9}`,
      avgDuration: Number(row.avg_duration_minutes),
    }));
  }, [durationRows]);

  const topRouteImpactData = useMemo(() => {
    return routeImpactRows
      .slice()
      .sort((a, b) => b.pct_duration_increase - a.pct_duration_increase)
      .slice(0, 5)
      .map((row) => ({
      routeLabel: `${row.start_station.split(" & ")[0]} -> ${row.end_station.split(" & ")[0]}`,
      pctIncrease: Number(row.pct_duration_increase),
    }));
  }, [routeImpactRows]);

  const popularRoutesData = useMemo(() => {
    return popularRouteRows.slice(0, 8).map((row) => ({
      routeLabel: `${row.start_station.split(" & ")[0]} -> ${row.end_station.split(" & ")[0]}`,
      tripCount: Number(row.trip_count),
    }));
  }, [popularRouteRows]);

  const riderBehaviorData = useMemo(() => {
    return riderBehaviorRows
      .slice()
      .sort((a, b) => Number(b.trip_count) - Number(a.trip_count))
      .slice(0, 10)
      .map((row) => ({
        bucket: `${row.weather_type} (${row.member_casual})`,
        tripCount: Number(row.trip_count),
      }));
  }, [riderBehaviorRows]);

  const hourlyPatternData = useMemo(() => {
    const labels = hourlyRows.map((row) => ({
      label: `${String(row.ride_hour).padStart(2, "0")}:00 ${row.member_casual === "member" ? "M" : "C"}`,
      tripCount: Number(row.trip_count),
    }));

    return labels.sort((a, b) => b.tripCount - a.tripCount).slice(0, 8);
  }, [hourlyRows]);

  const summary = useMemo(() => {
    const totalRides = monthlyRows.reduce(
      (sum, row) => sum + Number(row.avg_daily_ridership) * Number(row.total_days),
      0
    );

    const totalTripCount = durationRows.reduce((sum, row) => sum + Number(row.num_trips), 0);
    const weightedDuration = durationRows.reduce(
      (sum, row) => sum + Number(row.avg_duration_minutes) * Number(row.num_trips),
      0
    );

    const avgDurationMinutes = totalTripCount > 0 ? weightedDuration / totalTripCount : null;

    const avgTemps = monthlyRows.map((row) => Number(row.avg_monthly_temperature));
    const minTemp = avgTemps.length ? Math.min(...avgTemps) : null;
    const maxTemp = avgTemps.length ? Math.max(...avgTemps) : null;

    return {
      totalRidesLabel: formatWholeNumber(monthlyRows.length ? totalRides : null),
      avgDurationLabel: avgDurationMinutes === null ? "--" : `${avgDurationMinutes.toFixed(1)} min`,
      temperatureRangeLabel:
        minTemp === null || maxTemp === null
          ? "--"
          : `${Math.round(minTemp)}°F - ${Math.round(maxTemp)}°F`,
    };
  }, [durationRows, monthlyRows]);

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-slate-100">
      <Header active="dashboard" />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-12">
        <DashboardHero summary={summary} />

        <div className="grid gap-6 xl:grid-cols-2">
          <Section title="Average Trip Duration by Temperature Band">
            {durationByTempData.length ? (
              <BarGraph
                data={durationByTempData}
                xKey="tempBandLabel"
                yKey="avgDuration"
                barColor="#0EA5E9"
                xAxisLabel="Temperature Band (°F)"
                yAxisLabel="Avg Duration (min)"
              />
            ) : (
              <p className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 text-sm text-slate-300">
                No duration-by-temperature data is available from the backend right now.
              </p>
            )}
          </Section>

          <Section title="Routes Most Slowed by Bad Weather (%)">
            {topRouteImpactData.length ? (
              <BarGraph
                data={topRouteImpactData}
                xKey="routeLabel"
                yKey="pctIncrease"
                barColor="#F97316"
                xAxisLabel="Route"
                yAxisLabel="Duration Increase (%)"
                xTickAngle={-20}
              />
            ) : (
              <p className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 text-sm text-slate-300">
                No route weather-impact data is available from the backend right now.
              </p>
            )}
          </Section>

          <Section title="Most Popular Routes (Trip Count)">
            {popularRoutesData.length ? (
              <BarGraph
                data={popularRoutesData}
                xKey="routeLabel"
                yKey="tripCount"
                barColor="#22C55E"
                xAxisLabel="Route"
                yAxisLabel="Trips"
                xTickAngle={-20}
              />
            ) : (
              <p className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 text-sm text-slate-300">
                No popular-route data is available from the backend right now.
              </p>
            )}
          </Section>

          <Section title="Rider Behavior by Weather (Trip Count)">
            {riderBehaviorData.length ? (
              <BarGraph
                data={riderBehaviorData}
                xKey="bucket"
                yKey="tripCount"
                barColor="#A78BFA"
                xAxisLabel="Weather + Rider Type"
                yAxisLabel="Trips"
                xTickAngle={-20}
              />
            ) : (
              <p className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 text-sm text-slate-300">
                No rider-behavior data is available from the backend right now.
              </p>
            )}
          </Section>

          <Section title="Hourly Ridership Pattern (Top Buckets)">
            {hourlyPatternData.length ? (
              <BarGraph
                data={hourlyPatternData}
                xKey="label"
                yKey="tripCount"
                barColor="#FACC15"
                xAxisLabel="Hour + Rider Type"
                yAxisLabel="Trips"
                xTickAngle={-20}
                showBarLabels={false}
              />
            ) : (
              <p className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 text-sm text-slate-300">
                No hourly-pattern data is available from the backend right now.
              </p>
            )}
          </Section>
        </div>
      </main>
    </div>
  );
}

import type {
  BadWeatherDemandRow,
  DurationByTempBandRow,
  HourlyPatternRow,
  MonthlySummaryRow,
  PeakHourRow,
  PopularRouteRow,
  RideableTypeByWeatherRow,
  RiderBehaviorByWeatherRow,
  RouteWeatherImpactRow,
  TripEstimateResponse,
  WeatherSensitivityRow,
} from "../types";

const SERVER_API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_BASE_URL ?? "http://localhost:8080";

type QueryValue = string | number | null | undefined;

function buildUrl(path: string, query?: Record<string, QueryValue>) {
  const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
  const baseUrl = SERVER_API_BASE_URL.endsWith("/") ? SERVER_API_BASE_URL : `${SERVER_API_BASE_URL}/`;
  const url = new URL(normalizedPath, baseUrl);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === "") {
        continue;
      }

      url.searchParams.set(key, String(value));
    }
  }

  return url.toString();
}

async function fetchList<T>(path: string, query?: Record<string, QueryValue>): Promise<T[]> {
  try {
    const response = await fetch(buildUrl(path, query), {
      method: "GET",
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status} ${response.statusText}`);
    }

    const payload = (await response.json()) as unknown;
    return Array.isArray(payload) ? (payload as T[]) : [];
  } catch {
    return [];
  }
}

export function getDurationByTempBand() {
  return fetchList<DurationByTempBandRow>("/trips/duration_by_temp_band");
}

export function getMonthlySummary() {
  return fetchList<MonthlySummaryRow>("/weather/monthly_summary");
}

export function getRouteWeatherImpact(limit?: number) {
  return fetchList<RouteWeatherImpactRow>("/routes/weather_impact", { limit });
}

export function getPopularRoutes(limit?: number) {
  return fetchList<PopularRouteRow>("/routes/popular", {
    limit,
  });
}

export function getRiderBehaviorByWeather() {
  return fetchList<RiderBehaviorByWeatherRow>("/riders/behavior_by_weather");
}

export function getBadWeatherDemand(limit?: number) {
  return fetchList<BadWeatherDemandRow>("/stations/bad_weather_demand", {
    limit,
  });
}

export function getHourlyPattern(memberCasual?: "member" | "casual") {
  return fetchList<HourlyPatternRow>("/trips/hourly_pattern", {
    member_casual: memberCasual,
  });
}

export function getWeatherSensitivity() {
  return fetchList<WeatherSensitivityRow>("/stations/weather_sensitivity");
}

export function getPeakHoursByWeather() {
  return fetchList<PeakHourRow>("/stations/peak_hours");
}

export function getRideableTypeByWeather() {
  return fetchList<RideableTypeByWeatherRow>("/trips/rideable_type_by_weather");
}

type TripEstimateArgs = {
  startStationId: string;
  endStationId: string;
  departureHour?: number | null;
};

export async function getTripEstimate({
  startStationId,
  endStationId,
  departureHour,
}: TripEstimateArgs): Promise<TripEstimateResponse> {
  const response = await fetch(
    buildUrl("/routes/estimate", {
      start_station_id: startStationId,
      end_station_id: endStationId,
      departure_hour: departureHour ?? undefined,
    }),
    {
      method: "GET",
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(`Trip estimate request failed: ${response.status} ${response.statusText}`);
  }

  const payload = (await response.json()) as Partial<TripEstimateResponse> | null;

  return {
    trip_count: Number(payload?.trip_count) || 0,
    avg_duration_minutes: Number(payload?.avg_duration_minutes) || 0,
    median_duration_minutes: Number(payload?.median_duration_minutes) || 0,
    good_weather_avg_minutes: Number(payload?.good_weather_avg_minutes) || 0,
    bad_weather_avg_minutes: Number(payload?.bad_weather_avg_minutes) || 0,
  };
}
export interface Station {
  id: string;
  name: string;
  x?: number;
  y?: number;
  // Optional geographic coordinates (latitude / longitude) provided by backend
  lat?: number;
  lng?: number;
  borough?: string;
  lines?: string[];
}

export type WeatherCondition = "Clear Sky" | "Light Rain" | "Moderate Rain" | "Heavy Rain" | "Snow";

export interface TripEstimate {
  minutes: number;
  startStation: string;
  destinationStation: string;
  condition: WeatherCondition;
}

export interface ForecastReason {
  icon: string;
  title: string;
  description: string;
}

export interface StationForecastData {
  stationName: string;
  demandLevel: string;
  departuresPerHour: string;
  availability: string;
  rebalanceStatus: string;
  reasons: ForecastReason[];
}

export interface AuthorResponse {
  data: string;
}

export interface StationApi {
  station_id: string;
  station_name: string;
  latitude: number;
  longitude: number;
}

export interface StationDetailResponse {
  station_id: string;
  station_name: string;
  latitude: number;
  longitude: number;
}

export interface WeatherSensitivityRow {
  station_name: string;
  avg_rides_good_weather: number;
  avg_rides_bad_weather: number;
  ridership_drop: number;
}

export interface MonthlySummaryRow {
  month_start: string;
  total_days: number;
  bad_weather_days: number;
  pct_bad_weather_days: number;
  avg_monthly_temperature: number;
  total_monthly_precipitation: number;
  total_monthly_snow: number;
  avg_daily_ridership: number;
}

export interface DurationByTempBandRow {
  temp_band: number;
  num_trips: number;
  avg_duration_minutes: number;
  median_duration_minutes: number;
}

export interface PeakHourRow {
  station_name: string;
  weather_type: string;
  departure_hour: number;
  departures: number;
}

export interface PopularRouteRow {
  start_station_id: string;
  end_station_id: string;
  start_station: string;
  end_station: string;
  trip_count: number;
  avg_duration_minutes: number;
  median_duration_minutes: number;
}

export interface RiderBehaviorByWeatherRow {
  weather_type: string;
  member_casual: string;
  trip_count: number;
  avg_duration_minutes: number;
}

export interface RouteWeatherImpactRow {
  start_station_id: string;
  end_station_id: string;
  start_station: string;
  end_station: string;
  good_weather_trips: number;
  bad_weather_trips: number;
  good_weather_avg_minutes: number;
  bad_weather_avg_minutes: number;
  pct_duration_increase: number;
}

export interface BadWeatherDemandRow {
  station_name: string;
  bad_weather_days_above_average: number;
  avg_excess_departures: number;
}

export interface HourlyPatternRow {
  ride_hour: number;
  member_casual: string;
  trip_count: number;
  pct_of_rider_type_trips: number;
}

export interface RideableTypeByWeatherRow {
  weather_type: string;
  rideable_type: string;
  total_trips: number;
}

export interface TripEstimateResponse {
  trip_count: number;
  avg_duration_minutes: number;
  median_duration_minutes: number;
  good_weather_avg_minutes: number;
  bad_weather_avg_minutes: number;
}

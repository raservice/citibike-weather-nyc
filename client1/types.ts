export interface Station {
  id: string;
  name: string;
  lat?: number;
  lng?: number;
  borough?: string;
  lines?: string[];
}

export type WeatherCondition = "Clear Sky" | "Light Rain" | "Moderate Rain" | "Heavy Rain" | "Snow"; /* Hardcoded values */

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

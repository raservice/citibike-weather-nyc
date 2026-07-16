import { useEffect, useMemo, useState } from "react";
import { STATIONS, getCitiBikeStations, type CitiBikeStation } from "../lib/citibike-stations";

type StationPoint = {
  id: string;
  name: string;
  lat: number;
  lon: number;
};

type RoutePoint = {
  x: number;
  y: number;
};

type RouteMapProps = {
  startLabel: string;
  destinationLabel: string;
  pathPoints: RoutePoint[];
  note?: string;
};

export const NYC_STATIONS: StationPoint[] = STATIONS.map((station) => ({
  id: station.id,
  name: station.name,
  lat: station.lat,
  lon: station.lng,
}));

function latLngToPercent(lat: number, lng: number) {
  const minLat = 40.68;
  const maxLat = 40.88;
  const minLng = -74.02;
  const maxLng = -73.90;

  const x = ((lng - minLng) / (maxLng - minLng)) * 100;
  const y = (1 - (lat - minLat) / (maxLat - minLat)) * 100;

  return {
    x: Math.max(0, Math.min(100, x)),
    y: Math.max(0, Math.min(100, y)),
  };
}

export function RouteMap({ startLabel, destinationLabel, pathPoints, note }: RouteMapProps) {
  const [stations, setStations] = useState<CitiBikeStation[]>([]);

  useEffect(() => {
    let active = true;

    getCitiBikeStations().then((data) => {
      if (active) {
        setStations(data);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const mappedStations = useMemo(
    () =>
      stations.map((station) => ({
        ...station,
        lon: station.lng,
      })),
    [stations]
  );

  const routePointsWithCoords = useMemo(() => {
    if (!mappedStations.length) {
      return pathPoints;
    }

    return pathPoints.map((point, index) => {
      if (index === 0) {
        const station = mappedStations.find((item) => item.name === startLabel);
        if (station) {
          return latLngToPercent(station.lat, station.lng);
        }
      }

      if (index === pathPoints.length - 1) {
        const station = mappedStations.find((item) => item.name === destinationLabel);
        if (station) {
          return latLngToPercent(station.lat, station.lng);
        }
      }

      return point;
    });
  }, [destinationLabel, mappedStations, pathPoints, startLabel]);

  return (
    <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-6 shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.25em] text-sky-300">Route Overview</p>
          <p className="mt-1 text-lg font-semibold text-white">{startLabel} to {destinationLabel}</p>
        </div>
        {note ? <span className="text-sm text-slate-300">{note}</span> : null}
      </div>

      <div className="mt-4 h-72 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
        <svg viewBox="0 0 100 100" className="h-full w-full">
          <line x1="0" y1="100" x2="100" y2="0" stroke="rgba(125,211,252,0.35)" strokeWidth="1" />
          {routePointsWithCoords.length > 1 ? (
            <polyline
              points={routePointsWithCoords.map((point) => `${point.x},${point.y}`).join(" ")}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2"
              strokeLinecap="round"
            />
          ) : null}
          {routePointsWithCoords.map((point, index) => (
            <circle key={`${point.x}-${point.y}-${index}`} cx={point.x} cy={point.y} r="2.2" fill="#f8fafc" />
          ))}
        </svg>
      </div>
    </section>
  );
}

export default RouteMap;

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  APIProvider,
  AdvancedMarker,
  Map,
  Pin,
  useMap,
} from "@vis.gl/react-google-maps";
import { MarkerClusterer } from "@googlemaps/markerclusterer";
import type { Marker } from "@googlemaps/markerclusterer";
import { getCitiBikeStations, type CitiBikeStation } from "../lib/citibike-stations";

type StationPoint = {
  id: string;
  name: string;
  lat: number;
  lon: number;
};

type RouteMapProps = {
  startLabel: string;
  destinationLabel: string;
  note?: string;
};

export function getVisiblePois(
  stations: CitiBikeStation[],
  startLabel: string,
  destinationLabel: string
) {
  const selectedNames = new Set([startLabel, destinationLabel].filter(Boolean));

  if (selectedNames.size === 0) {
    return [];
  }

  return stations
    .filter((station) => selectedNames.has(station.name))
    .map((station) => ({
      key: station.id,
      name: station.name,
      location: { lat: station.lat, lng: station.lng },
    }));
}

const DEFAULT_CENTER = { lat: 40.741, lng: -73.989 };
const NYC_BOUNDS = {
  north: 40.9176,
  south: 40.4774,
  east: -73.7004,
  west: -74.2591,
};

type Poi = {
  key: string;
  name: string;
  location: { lat: number; lng: number };
};

type CircleProps = {
  center: { lat: number; lng: number } | null;
  radius: number;
  strokeColor: string;
  strokeOpacity: number;
  strokeWeight: number;
  fillColor: string;
  fillOpacity: number;
};

type RoutePolylineProps = {
  path: Array<{ lat: number; lng: number }>;
};

function RoutePolyline({ path }: RoutePolylineProps) {
  const map = useMap();
  const polylineRef = useRef<any>(null);

  useEffect(() => {
    if (!map) {
      return;
    }

    if (!polylineRef.current) {
      polylineRef.current = new (window as any).google.maps.Polyline({
        map,
        strokeColor: "#38bdf8",
        strokeOpacity: 0.95,
        strokeWeight: 4,
      });
    }

    if (path.length >= 2) {
      polylineRef.current.setPath(path);
      polylineRef.current.setMap(map);
      return;
    }

    polylineRef.current.setMap(null);
  }, [map, path]);

  return null;
}

function Circle({
  center,
  radius,
  strokeColor,
  strokeOpacity,
  strokeWeight,
  fillColor,
  fillOpacity,
}: CircleProps) {
  const map = useMap();
  const circleRef = useRef<any>(null);

  useEffect(() => {
    if (!map) {
      return;
    }

    if (!circleRef.current) {
      circleRef.current = new (window as any).google.maps.Circle({ map });
    }

    if (!center) {
      circleRef.current.setMap(null);
      return;
    }

    circleRef.current.setMap(map);
    circleRef.current.setOptions({
      center,
      radius,
      strokeColor,
      strokeOpacity,
      strokeWeight,
      fillColor,
      fillOpacity,
    });

    return () => {
      circleRef.current?.setMap(null);
    };
  }, [center, fillColor, fillOpacity, map, radius, strokeColor, strokeOpacity, strokeWeight]);

  return null;
}

function StationMarkers({
  pois,
  selectedStart,
  selectedDestination,
}: {
  pois: Poi[];
  selectedStart: string;
  selectedDestination: string;
}) {
  const map = useMap();
  const [circleCenter, setCircleCenter] = useState<{ lat: number; lng: number } | null>(null);
  const clusterer = useRef<MarkerClusterer | null>(null);
  const markersRef = useRef<{ [key: string]: Marker }>({});
  const markerRefCallbacks = useRef<{ [key: string]: (marker: Marker | null) => void }>({});

  useEffect(() => {
    if (!map) {
      return;
    }

    if (!clusterer.current) {
      clusterer.current = new MarkerClusterer({ map });
      const mountedMarkers = Object.values(markersRef.current);
      if (mountedMarkers.length) {
        clusterer.current.addMarkers(mountedMarkers);
      }
    }

    return () => {
      clusterer.current?.clearMarkers();
      clusterer.current = null;
    };
  }, [map]);

  const setMarkerRef = useCallback((key: string, marker: Marker | null) => {
    const existingMarker = markersRef.current[key];

    if (marker) {
      if (existingMarker === marker) {
        return;
      }

      markersRef.current[key] = marker;
      clusterer.current?.addMarker(marker);
      return;
    }

    if (!existingMarker) {
      return;
    }

    clusterer.current?.removeMarker(existingMarker);
    delete markersRef.current[key];
  }, []);

  const getMarkerRef = useCallback((key: string) => {
    if (!markerRefCallbacks.current[key]) {
      markerRefCallbacks.current[key] = (marker: Marker | null) => {
        setMarkerRef(key, marker);
      };
    }

    return markerRefCallbacks.current[key];
  }, [setMarkerRef]);

  const handleClick = useCallback((ev: any) => {
    if (!map || !ev.latLng) {
      return;
    }

    const center = { lat: ev.latLng.lat(), lng: ev.latLng.lng() };
    map.panTo(center);
    setCircleCenter(center);
  }, [map]);

  return (
    <>
      <Circle
        radius={800}
        center={circleCenter}
        strokeColor="#0c4cb3"
        strokeOpacity={1}
        strokeWeight={3}
        fillColor="#3b82f6"
        fillOpacity={0.3}
      />
      {pois.map((poi) => {
        const isStart = poi.name === selectedStart;
        const isDestination = poi.name === selectedDestination;

        return (
          <AdvancedMarker
            key={poi.key}
            position={poi.location}
            ref={getMarkerRef(poi.key)}
            clickable
            onClick={handleClick}
            title={poi.name}
          >
            <Pin
              background={isStart ? "#0EA5E9" : isDestination ? "#22C55E" : "#FBBC04"}
              glyphColor={isStart || isDestination ? "#ffffff" : "#000000"}
              borderColor="#111827"
            />
          </AdvancedMarker>
        );
      })}
    </>
  );
}

export function RouteMap({ startLabel, destinationLabel, note }: RouteMapProps) {
  const [stations, setStations] = useState<CitiBikeStation[]>([]);

  useEffect(() => {
    let active = true;

    getCitiBikeStations()
      .then((data) => {
        if (active) {
          setStations(data);
        }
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

  const pois = useMemo(
    () => getVisiblePois(stations, startLabel, destinationLabel),
    [destinationLabel, startLabel, stations]
  );

  const selectedCenter = useMemo(() => {
    const selected = stations.find((station) => station.name === startLabel);
    return selected ? { lat: selected.lat, lng: selected.lng } : DEFAULT_CENTER;
  }, [startLabel, stations]);

  const [routePath, setRoutePath] = useState<Array<{ lat: number; lng: number }>>([]);

  useEffect(() => {
    const start = stations.find((station) => station.name === startLabel);
    const destination = stations.find((station) => station.name === destinationLabel);

    if (!start || !destination || !(window as any).google) {
      setRoutePath([]);
      return;
    }

    const directionsService = new (window as any).google.maps.DirectionsService();

    directionsService.route(
      {
        origin: { lat: start.lat, lng: start.lng },
        destination: { lat: destination.lat, lng: destination.lng },
        travelMode: (window as any).google.maps.TravelMode.BICYCLING,
      },
      (result: any, status: string) => {
        if (status === "OK" && result?.routes?.[0]?.overview_path) {
          const path = result.routes[0].overview_path.map((point: any) => ({
            lat: point.lat(),
            lng: point.lng(),
          }));
          setRoutePath(path);
        } else {
          setRoutePath([
            { lat: start.lat, lng: start.lng },
            { lat: destination.lat, lng: destination.lng },
          ]);
        }
      }
    );
  }, [destinationLabel, startLabel, stations]);

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAP_ID;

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
        {!apiKey ? (
          <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-slate-700 px-4 text-center text-sm text-slate-300">
            Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to enable the interactive Google Map.
          </div>
        ) : (
          <APIProvider apiKey={apiKey} onLoad={() => console.log("Maps API has loaded.")}>
            <Map
              defaultZoom={13}
              defaultCenter={selectedCenter}
              mapId={mapId}
              style={{ width: "100%", height: "100%" }}
              restriction={{ latLngBounds: NYC_BOUNDS, strictBounds: true }}
              gestureHandling="greedy"
              disableDefaultUI={false}
            >
              {pois.length ? (
                <>
                  <RoutePolyline path={routePath} />
                  <StationMarkers
                    pois={pois}
                    selectedStart={startLabel}
                    selectedDestination={destinationLabel}
                  />
                </>
              ) : null}
            </Map>
          </APIProvider>
        )}
      </div>
    </section>
  );
}

export default RouteMap;

export interface CitiBikeStation {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

type StationApiRow = {
  station_id?: string;
  station_name?: string;
  latitude?: number;
  longitude?: number;
  id?: string;
  name?: string;
  lat?: number;
  lng?: number;
};

const SERVER_API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_BASE_URL ?? "http://localhost:8080";

export async function getCitiBikeStations(): Promise<CitiBikeStation[]> {
  try {
    const response = await fetch(`${SERVER_API_BASE_URL}/stations`, {
      method: "GET",
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Stations request failed: ${response.status} ${response.statusText}`);
    }

    const rows = (await response.json()) as StationApiRow[];
    return rows.map((row) => ({
      id: row.station_id ?? row.id ?? "",
      name: row.station_name ?? row.name ?? "",
      lat: Number(row.latitude ?? row.lat),
      lng: Number(row.longitude ?? row.lng),
    }));
  } catch {
    return [];
  }
}

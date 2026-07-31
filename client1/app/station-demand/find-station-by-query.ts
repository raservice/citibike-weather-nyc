import type { CitiBikeStation } from "../lib/citibike-stations";

export function findStationByQuery(query: string, stations: CitiBikeStation[] = []) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;

  const exactMatch = stations.find((station) => station.name.toLowerCase() === normalized);
  if (exactMatch) return exactMatch;

  const containsMatch = stations.find((station) => station.name.toLowerCase().includes(normalized));
  if (containsMatch) return containsMatch;

  const tokens = normalized.split(/\s+/).filter(Boolean);
  if (!tokens.length) return null;

  let bestMatch: CitiBikeStation | null = null;
  let bestScore = -1;

  for (const station of stations) {
    const nameLower = station.name.toLowerCase();
    const score = tokens.reduce((count, token) => count + (nameLower.includes(token) ? 1 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      bestMatch = station;
    }
  }

  return bestScore > 0 ? bestMatch : null;
}

export interface CitiBikeStation {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export const STATIONS: CitiBikeStation[] = [
  { id: "72", name: "W 52 St & 11 Ave", lat: 40.76727216, lng: -73.99392888 },
  { id: "79", name: "Franklin St & W Broadway", lat: 40.71911552, lng: -74.00666661 },
  { id: "82", name: "St James Pl & Pearl St", lat: 40.71117416, lng: -74.00016545 },
  { id: "83", name: "Atlantic Ave & Fort Greene Pl", lat: 40.68382604, lng: -73.97632328 },
  { id: "116", name: "W 17 St & 8 Ave", lat: 40.74177603, lng: -74.00149746 },
  { id: "119", name: "Park Ave & St Edwards St", lat: 40.69608941, lng: -73.97803415 },
  { id: "120", name: "Lexington Ave & Classon Ave", lat: 40.68676793, lng: -73.95928168 },
  { id: "127", name: "Barrow St & Hudson St", lat: 40.73172428, lng: -74.00674436 },
  { id: "128", name: "MacDougal St & Prince St", lat: 40.72710258, lng: -74.00297088 },
  { id: "137", name: "E 56 St & Madison Ave", lat: 40.761628, lng: -73.972924 },
  { id: "143", name: "Clinton St & Joralemon St", lat: 40.69239502, lng: -73.99337909 },
  { id: "144", name: "Nassau St & Navy St", lat: 40.69839895, lng: -73.98068914 },
  { id: "146", name: "Hudson St & Reade St", lat: 40.71625008, lng: -74.0091059 },
  { id: "147", name: "Greenwich St & Warren St", lat: 40.71542197, lng: -74.01121978 },
  { id: "150", name: "E 2 St & Avenue C", lat: 40.7208736, lng: -73.98085795 },
  { id: "151", name: "Cleveland Pl & Spring St", lat: 40.7218158, lng: -73.99720307 },
  { id: "152", name: "Warren St & Church St", lat: 40.71473993, lng: -74.00910627 },
  { id: "153", name: "E 40 St & 5 Ave", lat: 40.75206231, lng: -73.9816324 },
  { id: "157", name: "Henry St & Atlantic Ave", lat: 40.69089272, lng: -73.99612349 },
  { id: "160", name: "E 37 St & Lexington Ave", lat: 40.748238, lng: -73.978311 },
  { id: "161", name: "LaGuardia Pl & W 3 St", lat: 40.72917025, lng: -73.99810231 },
  { id: "164", name: "E 47 St & 2 Ave", lat: 40.75323098, lng: -73.97032517 },
  { id: "167", name: "E 39 St & 3 Ave", lat: 40.7489006, lng: -73.97604882 },
  { id: "168", name: "W 18 St & 6 Ave", lat: 40.73971301, lng: -73.99456405 },
  { id: "173", name: "Broadway & W 49 St", lat: 40.76064679, lng: -73.98442659 },
  { id: "174", name: "E 25 St & 1 Ave", lat: 40.7381765, lng: -73.97738662 },
  { id: "195", name: "Liberty St & Broadway", lat: 40.70905623, lng: -74.01043382 },
  { id: "212", name: "W 16 St & The High Line", lat: 40.74334935, lng: -74.00681753 },
  { id: "216", name: "Columbia Heights & Cranberry St", lat: 40.70037867, lng: -73.99548059 },
  { id: "217", name: "Old Fulton St", lat: 40.70277159, lng: -73.99383605 },
  { id: "218", name: "Gallatin Pl & Livingston St", lat: 40.69028437, lng: -73.98707105 },
  { id: "223", name: "W 13 St & 7 Ave", lat: 40.73781509, lng: -73.99994661 },
  { id: "224", name: "Spruce St & Nassau St", lat: 40.71146364, lng: -74.00552427 },
  { id: "225", name: "W 14 St & The High Line", lat: 40.74195138, lng: -74.00803013 },
  { id: "228", name: "E 48 St & 3 Ave", lat: 40.7546011, lng: -73.97187886 },
  { id: "229", name: "Great Jones St", lat: 40.72743423, lng: -73.99379029 },
  { id: "232", name: "Cadman Plaza E & Tillary St", lat: 40.69597683, lng: -73.99014892 },
  { id: "233", name: "Joralemon St & Adams St", lat: 40.69246277, lng: -73.98963911 },
  { id: "236", name: "St Marks Pl & 2 Ave", lat: 40.7284186, lng: -73.98713956 },
];

export async function getCitiBikeStations(): Promise<CitiBikeStation[]> {
  return STATIONS;
}

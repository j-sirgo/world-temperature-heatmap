export type City = { name: string; lat: number; lon: number };

// ten pairs of cities at matching latitudes on each side of the equator, sorted north to
// south: row k and row 19 - k are a pair (Belfast and Ushuaia, Montreal and Dunedin, ...).
// all near sea level, so altitude does not blur the comparison.
// the order matters twice: it is the row order of the chart, and the API returns one
// object per city in request order
export const CITIES: City[] = [
  { name: "Belfast", lat: 54.6, lon: -5.93 },
  { name: "Montreal", lat: 45.5, lon: -73.57 },
  { name: "Rome", lat: 41.9, lon: 12.5 },
  { name: "Athens", lat: 37.98, lon: 23.73 },
  { name: "Tokyo", lat: 35.68, lon: 139.69 },
  { name: "Los Angeles", lat: 34.05, lon: -118.24 },
  { name: "Cairo", lat: 30.04, lon: 31.24 },
  { name: "Havana", lat: 23.11, lon: -82.37 },
  { name: "Bangkok", lat: 13.76, lon: 100.5 },
  { name: "Singapore", lat: 1.35, lon: 103.82 },
  { name: "Belém", lat: -1.46, lon: -48.5 },
  { name: "Lima", lat: -12.05, lon: -77.04 },
  { name: "Rio de Janeiro", lat: -22.91, lon: -43.17 },
  { name: "Durban", lat: -29.86, lon: 31.03 },
  { name: "Cape Town", lat: -33.92, lon: 18.42 },
  { name: "Buenos Aires", lat: -34.6, lon: -58.38 },
  { name: "Melbourne", lat: -37.81, lon: 144.96 },
  { name: "Wellington", lat: -41.29, lon: 174.78 },
  { name: "Dunedin", lat: -45.87, lon: 170.5 },
  { name: "Ushuaia", lat: -54.8, lon: -68.3 },
];

const cityByName = new Map(CITIES.map((city) => [city.name, city]));

export const getCity = (name: string) => cityByName.get(name);

// the city at the matching latitude in the other hemisphere
export const getMirrorCity = (name: string): City | undefined => {
  const index = CITIES.findIndex((city) => city.name === name);
  return index === -1 ? undefined : CITIES[CITIES.length - 1 - index];
};

// 54.6 -> "54.6°N", -33.92 -> "33.9°S"
export const formatLatitude = (lat: number) => `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? "N" : "S"}`;

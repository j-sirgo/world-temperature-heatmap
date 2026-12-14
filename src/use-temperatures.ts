import { useEffect, useState } from "react";
import { CITIES } from "./cities";
import { toCells, YEAR } from "./wrangle";
import type { Cell, OpenMeteoCity } from "./wrangle";

// the archive (historical) API. comma-separated coordinates return every city in one request
const URL =
  "https://archive-api.open-meteo.com/v1/archive" +
  `?latitude=${CITIES.map((city) => city.lat).join(",")}` +
  `&longitude=${CITIES.map((city) => city.lon).join(",")}` +
  `&start_date=${YEAR}-01-01&end_date=${YEAR}-12-31` +
  "&daily=temperature_2m_mean&timezone=auto";

export function useTemperatures() {
  const [cells, setCells] = useState<Cell[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // the url is fixed, so a retry is the only thing that reruns the fetch
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;

    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(URL);
        // fetch rejects only on a network failure: a 429 or 500 resolves with ok === false
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        // json() is any: the annotation is a claim, so check the shape the wrangling relies on
        const json: OpenMeteoCity[] = await response.json();
        if (!Array.isArray(json) || json.length !== CITIES.length) {
          throw new Error("unexpected response shape");
        }

        if (!ignore) setCells(toCells(json));
      } catch (e) {
        if (!ignore) setError(e instanceof Error ? e.message : String(e));
      } finally {
        if (!ignore) setIsLoading(false);
      }
    };

    fetchData();
    return () => {
      ignore = true;
    };
  }, [attempt]);

  const retry = () => setAttempt((n) => n + 1);

  return { cells, isLoading, error, retry };
}

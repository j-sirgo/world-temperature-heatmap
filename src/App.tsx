import { useState } from "react";
import { CITIES } from "./cities";
import { getColorScale } from "./colors";
import type { Mode } from "./colors";
import { Legend } from "./Legend";
import { ResponsiveHeatmap } from "./ResponsiveHeatmap";
import { useTemperatures } from "./use-temperatures";
import { YEAR } from "./wrangle";

const MODES: { id: Mode; label: string; legendTitle: string; note: string }[] = [
  {
    id: "absolute",
    label: "Temperature",
    legendTitle: "Weekly mean temperature (°C)",
    note: "Darker is hotter. Above the equator the warm weeks sit in the middle of the year; below it they sit at both ends.",
  },
  {
    id: "relative",
    label: "Against each city's own average",
    legendTitle: `Difference from the city's ${YEAR} average (°C)`,
    note: "Each city is compared with its own average for the year: red weeks are warmer than usual for that city, blue weeks colder. Cities near the equator stay pale because their temperature barely has a season.",
  },
];

const north = CITIES[0];
const south = CITIES[CITIES.length - 1];

function App() {
  const { cells, isLoading, error, retry } = useTemperatures();
  const [modeId, setModeId] = useState<Mode>("absolute");

  const mode = MODES.find((m) => m.id === modeId) ?? MODES[0];

  return (
    <main className="page">
      <header className="page-header">
        <h1>Same latitude, opposite season</h1>
        <p className="lead">
          Weekly mean temperatures in {YEAR} for ten pairs of cities at matching latitudes north and south of
          the equator. Rows run from {north.name} at the top to {south.name} at the bottom, so each city's twin
          is its mirror image across the equator line.
        </p>
      </header>

      <figure className="card">
        <div className="controls">
          <div className="toggle" role="group" aria-label="Color the cells by">
            {MODES.map((m) => (
              <button key={m.id} type="button" aria-pressed={m.id === modeId} onClick={() => setModeId(m.id)}>
                {m.label}
              </button>
            ))}
          </div>
          {cells && (
            <Legend
              colorScale={getColorScale(cells, modeId)}
              title={mode.legendTitle}
              signed={modeId === "relative"}
            />
          )}
        </div>

        <p className="mode-note">{mode.note}</p>

        <div className="chart">
          {isLoading ? (
            <div className="status loading" role="status">
              Loading {YEAR} temperatures for {CITIES.length} cities…
            </div>
          ) : error || !cells ? (
            <div className="status" role="alert">
              <p>Could not load the data ({error ?? "no data"}).</p>
              <button type="button" onClick={retry}>
                Try again
              </button>
            </div>
          ) : (
            <ResponsiveHeatmap cells={cells} mode={modeId} colorScale={getColorScale(cells, modeId)} />
          )}
        </div>

        <figcaption>
          <span className="hover-hint">
            Hover a cell for its values and for the same week in its twin city.{" "}
          </span>
          Weeks are 7-day blocks counted from January 1; the last block has 8 days. Data: daily mean air
          temperature at 2 m from the{" "}
          <a href="https://open-meteo.com/en/docs/historical-weather-api" target="_blank" rel="noreferrer">
            Open-Meteo historical weather API
          </a>
          , fetched when the page loads.
        </figcaption>
      </figure>
    </main>
  );
}

export default App;

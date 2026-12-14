# World temperature heatmap

Weekly mean temperatures in 2025 for 20 cities, as a React + D3 heatmap. The cities are ten pairs
at matching latitudes north and south of the equator (Belfast and Ushuaia, Montreal and Dunedin,
and so on), sorted from north to south, so the two hemispheres mirror each other across the
equator line and the opposite seasons line up.

Two views of the same data:

- **Temperature:** each cell is the city's mean temperature that week.
- **Against each city's own average:** each cell is the difference from that city's mean over the
  year, which shows the seasonal swing even where the absolute temperatures are similar.

Hovering a cell shows its values and the same week in its twin city.

Data is fetched at runtime, in one request, from the
[Open-Meteo historical weather API](https://open-meteo.com/en/docs/historical-weather-api). It's
the Data fetching module project from the
[D3 ❤️ React course](https://www.react-graph-gallery.com/react-d3-dataviz-course).

**Live:** https://j-sirgo.github.io/world-temperature-heatmap/

## Run

```
npm install
npm run dev
```

Deploy to GitHub Pages with `npm run deploy`.

## Code

- `src/cities.ts`: the 20 cities, in row order
- `src/use-temperatures.ts`: the fetch, with loading, error and retry
- `src/wrangle.ts`: API response to one row per city and week
- `src/colors.ts`: the color scale of each view
- `src/Heatmap.tsx`, `src/ResponsiveHeatmap.tsx`: the chart and its size wrapper
- `src/Legend.tsx`, `src/Tooltip.tsx`: color legend and hover tooltip

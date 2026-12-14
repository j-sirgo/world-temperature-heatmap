import * as d3 from "d3";
import { CITIES } from "./cities";

export const YEAR = 2025;
export const WEEK_COUNT = 52;

const DAYS_PER_WEEK = 7;
const DAY_MS = 86_400_000;
const YEAR_START = Date.UTC(YEAR, 0, 1);
const YEAR_END = Date.UTC(YEAR, 11, 31);

// the fields of the Open-Meteo archive response that the chart uses: one object per city,
// in request order, with the dates and the values as two parallel arrays
export type OpenMeteoCity = {
  daily: {
    time: string[];
    temperature_2m_mean: (number | null)[];
  };
};

// one cell of the heatmap
export type Cell = {
  city: string;
  week: number; // 0 to 51
  value: number; // mean temperature that week, °C
  deviation: number; // value minus the city's own mean over the year, °C
};

type DailyRow = { city: string; week: number; temp: number };

// day of the year, 0 for January 1. both dates are read as UTC, so the difference is a
// whole number of days whatever the reader's time zone
export const dayOfYear = (timestamp: number) => Math.round((timestamp - YEAR_START) / DAY_MS);

export function toCells(response: OpenMeteoCity[]): Cell[] {
  // long daily rows. cities are matched by position, not by latitude: the API snaps the
  // coordinates to its own grid
  const daily: DailyRow[] = response.flatMap((cityData, cityIndex) => {
    const city = CITIES[cityIndex].name;
    const { time, temperature_2m_mean: temps } = cityData.daily;

    return time.flatMap((date, i) => {
      const temp = temps[i];
      if (temp === null || temp === undefined) return []; // a missing day is dropped

      // 7-day buckets from January 1; the 365th day is folded into the last week so there
      // are exactly 52 columns
      const week = Math.min(WEEK_COUNT - 1, Math.floor(dayOfYear(Date.parse(date)) / DAYS_PER_WEEK));
      return [{ city, week, temp }];
    });
  });

  // each city's mean over the whole year, from the daily values
  const yearMean = d3.rollup(
    daily,
    (rows) => d3.mean(rows, (d) => d.temp) ?? 0,
    (d) => d.city,
  );

  // mean per city and week, flattened back into rows
  return d3
    .rollups(
      daily,
      (rows) => d3.mean(rows, (d) => d.temp) ?? 0,
      (d) => d.city,
      (d) => d.week,
    )
    .flatMap(([city, weeks]) =>
      weeks.map(([week, value]) => ({
        city,
        week,
        value,
        deviation: value - (yearMean.get(city) ?? value),
      })),
    );
}

// first and last day of a week bucket, as UTC dates
export function getWeekRange(week: number): [Date, Date] {
  const start = YEAR_START + week * DAYS_PER_WEEK * DAY_MS;
  const end = week === WEEK_COUNT - 1 ? YEAR_END : start + (DAYS_PER_WEEK - 1) * DAY_MS;
  return [new Date(start), new Date(end)];
}

// where a calendar date falls on the week axis, in weeks (fractional)
export const getWeekPosition = (month: number, day: number) =>
  dayOfYear(Date.UTC(YEAR, month, day)) / DAYS_PER_WEEK;

import * as d3 from "d3";
import type { Cell } from "./wrangle";

// absolute: the temperature itself. relative: each city against its own mean over the year
export type Mode = "absolute" | "relative";

export type ColorScale = d3.ScaleSequential<string>;

export const TEXT_COLOR = "#1f2328";
export const MUTED_COLOR = "#57606a";
export const RULE_COLOR = "#8c959f";

// which field of a cell the mode colors by
export const getCellValue = (cell: Cell, mode: Mode) => (mode === "absolute" ? cell.value : cell.deviation);

// two palettes that cannot be mistaken for each other: light-to-dark for the temperature,
// blue-white-red around zero for the difference from the city's own mean
export function getColorScale(cells: Cell[], mode: Mode): ColorScale {
  if (mode === "absolute") {
    const [min, max] = d3.extent(cells, (d) => d.value);
    return d3.scaleSequential(d3.interpolateYlOrRd).domain([min ?? 0, max ?? 1]);
  }

  // symmetric domain, so white is exactly "the city's own average"
  const maxAbs = d3.max(cells, (d) => Math.abs(d.deviation)) ?? 1;
  return d3.scaleSequential((t: number) => d3.interpolateRdBu(1 - t)).domain([-maxAbs, maxAbs]);
}

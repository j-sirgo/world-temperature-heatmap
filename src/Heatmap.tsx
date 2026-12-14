import { useState } from "react";
import * as d3 from "d3";
import { CITIES, formatLatitude, getCity, getMirrorCity } from "./cities";
import { MUTED_COLOR, RULE_COLOR, TEXT_COLOR, getCellValue } from "./colors";
import type { ColorScale, Mode } from "./colors";
import { Tooltip, TOOLTIP_OFFSET } from "./Tooltip";
import type { InteractionData } from "./Tooltip";
import { WEEK_COUNT, YEAR, getWeekPosition, getWeekRange } from "./wrangle";
import type { Cell } from "./wrangle";

const MARGIN = { top: 24, right: 58, bottom: 26, left: 108 };
// below COMPACT_WIDTH: the latitude column goes, labels shrink, months become one letter
const MARGIN_COMPACT = { top: 24, right: 4, bottom: 24, left: 88 };
const COMPACT_WIDTH = 520;

const CELL_GAP = 1; // px of background between cells
const LABEL_PADDING = 8; // px between the cells and a row label
const TICK_LENGTH = 5;

// the equator takes one empty row between the two hemispheres
const EQUATOR = "__equator__";
const ROWS = [
  ...CITIES.filter((city) => city.lat >= 0).map((city) => city.name),
  EQUATOR,
  ...CITIES.filter((city) => city.lat < 0).map((city) => city.name),
];
const WEEKS = d3.range(WEEK_COUNT);
const MONTHS = d3.range(12);

// month and day of the two solstices: the sun's high point in each hemisphere
const SOLSTICES = [
  { id: "june", month: 5, day: 21, label: "June solstice", shortLabel: "Jun 21" },
  { id: "december", month: 11, day: 21, label: "December solstice", shortLabel: "Dec 21" },
];

const formatMonth = d3.utcFormat("%b");
const formatDay = d3.utcFormat("%b %-d");

const getCellId = (city: string, week: number) => `${city}|${week}`;

export type HeatmapProps = {
  width: number;
  height: number;
  cells: Cell[];
  mode: Mode;
  colorScale: ColorScale;
};

export const Heatmap = ({ width, height, cells, mode, colorScale }: HeatmapProps) => {
  // the hovered cell's id, snapped from the cursor: the chart re-renders only when the
  // cursor crosses into another cell. null means nothing is hovered
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  if (width === 0 || height === 0) return null;

  const compact = width < COMPACT_WIDTH;
  const margin = compact ? MARGIN_COMPACT : MARGIN;
  const fontSize = compact ? 11 : 12;

  const boundsWidth = width - margin.left - margin.right;
  const boundsHeight = height - margin.top - margin.bottom;

  const xScale = d3.scaleBand<number>().domain(WEEKS).range([0, boundsWidth]);
  const yScale = d3.scaleBand().domain(ROWS).range([0, boundsHeight]);
  const cellWidth = xScale.bandwidth();
  const cellHeight = yScale.bandwidth();

  const cellById = new Map(cells.map((cell) => [getCellId(cell.city, cell.week), cell]));

  // hover: the cell under the cursor and the same week in its mirror city
  const hovered = hoveredId === null ? null : (cellById.get(hoveredId) ?? null);
  const mirrorCity = hovered ? getMirrorCity(hovered.city) : undefined;
  const mirror = hovered && mirrorCity ? (cellById.get(getCellId(mirrorCity.name, hovered.week)) ?? null) : null;

  const equatorY = (yScale(EQUATOR) ?? 0) + cellHeight / 2;

  let interactionData: InteractionData | null = null;
  if (hovered) {
    const xPos = (xScale(hovered.week) ?? 0) + cellWidth / 2;
    const yPos = (yScale(hovered.city) ?? 0) + cellHeight / 2;
    // room on each side of the cell, out to the edge of the svg
    const roomLeft = xPos + margin.left - TOOLTIP_OFFSET;
    const roomRight = boundsWidth - xPos + margin.right - TOOLTIP_OFFSET;
    const [start, end] = getWeekRange(hovered.week);
    const city = getCity(hovered.city);

    interactionData = {
      xPos,
      yPos,
      flipX: roomLeft > roomRight,
      flipY: yPos > boundsHeight / 2,
      maxWidth: Math.max(roomLeft, roomRight),
      title: city ? `${city.name} (${formatLatitude(city.lat)})` : hovered.city,
      subtitle: `${formatDay(start)}–${formatDay(end)}, ${YEAR}`,
      color: colorScale(getCellValue(hovered, mode)),
      rows: [
        { label: "Mean temperature", value: hovered.value, kind: "temperature" },
        { label: `Against its ${YEAR} average`, value: hovered.deviation, kind: "difference" },
        ...(mirror && mirrorCity
          ? [{ label: `${mirrorCity.name}, same week`, value: mirror.value, kind: "temperature" as const }]
          : []),
      ],
    };
  }

  // snap the cursor to a cell. measured from the hit rect itself, which covers the bounds
  const handleMouseMove = (event: React.MouseEvent<SVGRectElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const column = Math.floor((event.clientX - box.left) / xScale.step());
    const row = Math.floor((event.clientY - box.top) / yScale.step());
    const week = Math.max(0, Math.min(WEEK_COUNT - 1, column));
    const city = ROWS[Math.max(0, Math.min(ROWS.length - 1, row))];
    setHoveredId(city === EQUATOR ? null : getCellId(city, week));
  };

  return (
    <div style={{ position: "relative" }}>
      <svg
        width={width}
        height={height}
        style={{ display: "block" }}
        role="img"
        aria-label={`Heatmap of weekly mean temperatures in ${YEAR} for ${CITIES.length} cities, ordered from north to south`}
      >
        <g transform={`translate(${margin.left}, ${margin.top})`}>
          {/* cells */}
          {cells.map((cell) => (
            <rect
              key={getCellId(cell.city, cell.week)}
              x={xScale(cell.week) ?? 0}
              y={yScale(cell.city) ?? 0}
              width={Math.max(0, cellWidth - CELL_GAP)}
              height={Math.max(0, cellHeight - CELL_GAP)}
              fill={colorScale(getCellValue(cell, mode))}
            />
          ))}

          {/* row labels: the city on the left, its latitude on the right */}
          {CITIES.map((city) => {
            const y = (yScale(city.name) ?? 0) + cellHeight / 2;
            const highlighted = city.name === hovered?.city || city.name === mirrorCity?.name;
            return (
              <g key={city.name} fontSize={fontSize} fontWeight={highlighted ? 600 : 400}>
                <text x={-LABEL_PADDING} y={y} textAnchor="end" dominantBaseline="central" fill={TEXT_COLOR}>
                  {city.name}
                </text>
                {!compact && (
                  <text x={boundsWidth + LABEL_PADDING} y={y} dominantBaseline="central" fill={MUTED_COLOR}>
                    {formatLatitude(city.lat)}
                  </text>
                )}
              </g>
            );
          })}

          {/* the equator, in the empty row between the hemispheres */}
          <line x1={0} x2={boundsWidth} y1={equatorY} y2={equatorY} stroke={RULE_COLOR} strokeDasharray="4 3" />
          <text
            x={-LABEL_PADDING}
            y={equatorY}
            textAnchor="end"
            dominantBaseline="central"
            fontSize={fontSize}
            fontStyle="italic"
            fill={MUTED_COLOR}
          >
            Equator
          </text>

          {/* solstices, above the cells */}
          {SOLSTICES.map((solstice) => {
            const x = getWeekPosition(solstice.month, solstice.day) * xScale.step();
            // the december label would run off the right edge if it were centered
            const nearRightEdge = x > boundsWidth / 2;
            return (
              <g key={solstice.id} transform={`translate(${x}, 0)`}>
                <line y1={-TICK_LENGTH - 1} y2={-1} stroke={MUTED_COLOR} />
                <text
                  x={nearRightEdge ? 4 : 0}
                  y={-TICK_LENGTH - 5}
                  textAnchor={nearRightEdge ? "end" : "middle"}
                  fontSize={fontSize}
                  fill={MUTED_COLOR}
                >
                  {compact ? solstice.shortLabel : solstice.label}
                </text>
              </g>
            );
          })}

          {/* month ticks, below the cells */}
          {MONTHS.map((month) => {
            const x = getWeekPosition(month, 1) * xScale.step();
            const label = formatMonth(new Date(Date.UTC(YEAR, month, 1)));
            return (
              <g key={month} transform={`translate(${x}, ${boundsHeight})`}>
                <line y2={TICK_LENGTH} stroke={RULE_COLOR} />
                <text x={3} y={TICK_LENGTH + 11} fontSize={fontSize} fill={MUTED_COLOR}>
                  {compact ? label[0] : label}
                </text>
              </g>
            );
          })}

          {/* hover layer: outlines on the hovered cell and on its mirror city's cell */}
          <g style={{ pointerEvents: "none" }} fill="none" stroke={TEXT_COLOR}>
            {hovered && (
              <rect
                x={(xScale(hovered.week) ?? 0) - CELL_GAP / 2}
                y={(yScale(hovered.city) ?? 0) - CELL_GAP / 2}
                width={cellWidth}
                height={cellHeight}
                strokeWidth={2}
              />
            )}
            {mirror && (
              <rect
                x={(xScale(mirror.week) ?? 0) - CELL_GAP / 2}
                y={(yScale(mirror.city) ?? 0) - CELL_GAP / 2}
                width={cellWidth}
                height={cellHeight}
                strokeWidth={1.5}
                strokeDasharray="3 2"
              />
            )}
          </g>

          {/* one transparent hit rect over the bounds, drawn last so it gets the mouse */}
          <rect
            width={boundsWidth}
            height={boundsHeight}
            fill="transparent"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHoveredId(null)}
          />
        </g>
      </svg>

      {/* tooltip layer over the bounds: a cell's x and y are the tooltip's left and top */}
      <div
        style={{
          position: "absolute",
          top: margin.top,
          left: margin.left,
          width: boundsWidth,
          height: boundsHeight,
          pointerEvents: "none",
        }}
      >
        <Tooltip interactionData={interactionData} />
      </div>
    </div>
  );
};

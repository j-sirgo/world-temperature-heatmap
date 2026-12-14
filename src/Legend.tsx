import * as d3 from "d3";
import { MUTED_COLOR } from "./colors";
import type { ColorScale } from "./colors";

const WIDTH = 280;
const BAR_HEIGHT = 10;
const TICK_LENGTH = 4;
const LABEL_HEIGHT = 14;
const HEIGHT = BAR_HEIGHT + TICK_LENGTH + LABEL_HEIGHT;
const MARGIN_X = 14; // room for half a tick label at each end
const STEP_COUNT = 70; // slices of color that make up the bar
const TICK_COUNT = 6;

type LegendProps = {
  colorScale: ColorScale;
  title: string;
  signed: boolean; // show a plus sign on positive values
};

export const Legend = ({ colorScale, title, signed }: LegendProps) => {
  const [min, max] = colorScale.domain();
  const barWidth = WIDTH - 2 * MARGIN_X;

  const xScale = d3.scaleLinear().domain([min, max]).range([0, barWidth]);
  const stepWidth = barWidth / STEP_COUNT;
  const steps = d3.range(STEP_COUNT).map((i) => min + ((i + 0.5) / STEP_COUNT) * (max - min));

  const formatTick = d3.format(signed ? "+d" : "d");

  return (
    <div className="legend">
      <div className="legend-title">{title}</div>
      <svg width={WIDTH} height={HEIGHT} style={{ display: "block" }} role="img" aria-label={title}>
        <g transform={`translate(${MARGIN_X}, 0)`}>
          {steps.map((value, i) => (
            <rect
              key={i}
              x={i * stepWidth}
              y={0}
              // a hair wider than the step, so no background shows between slices
              width={stepWidth + 0.5}
              height={BAR_HEIGHT}
              fill={colorScale(value)}
            />
          ))}
          {xScale.ticks(TICK_COUNT).map((tick) => (
            <g key={tick} transform={`translate(${xScale(tick)}, ${BAR_HEIGHT})`}>
              <line y2={TICK_LENGTH} stroke={MUTED_COLOR} />
              <text y={TICK_LENGTH + 11} textAnchor="middle" fontSize={11} fill={MUTED_COLOR}>
                {tick === 0 ? "0" : formatTick(tick)}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
};

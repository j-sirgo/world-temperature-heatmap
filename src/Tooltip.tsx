import * as d3 from "d3";

// one line of the tooltip. "temperature" is a reading (21.3 °C), "difference" is signed (+6.2 °C)
export type TooltipRow = { label: string; value: number; kind: "temperature" | "difference" };

// everything the tooltip needs to draw itself, in one object. null means "nothing hovered"
export type InteractionData = {
  // anchor point (the hovered cell), in the overlay's coordinates
  xPos: number;
  yPos: number;
  // the tooltip opens away from the side with less room
  flipX: boolean;
  flipY: boolean;
  // room (px) on the side the tooltip opens to, so it narrows instead of being cut off
  maxWidth: number;
  title: string;
  subtitle: string;
  color: string; // border color, to tie the tooltip to its cell
  rows: TooltipRow[];
};

type TooltipProps = { interactionData: InteractionData | null };

export const TOOLTIP_OFFSET = 14; // px between the anchor and the tooltip's corner
const TOOLTIP_MAX_WIDTH = 260;

// formatted here, not in the chart, so every value reads the same way
const formatTemperature = d3.format(".1f");
const formatDifference = d3.format("+.1f");

export const Tooltip = ({ interactionData }: TooltipProps) => {
  if (!interactionData) return null;

  const { xPos, yPos, flipX, flipY, maxWidth, title, subtitle, color, rows } = interactionData;

  // translate by the tooltip's own size (-100%) to flip it, so it never has to be measured
  const shiftX = flipX ? `calc(-100% - ${TOOLTIP_OFFSET}px)` : `${TOOLTIP_OFFSET}px`;
  const shiftY = flipY ? `calc(-100% - ${TOOLTIP_OFFSET}px)` : `${TOOLTIP_OFFSET}px`;

  return (
    <div
      className="tooltip"
      role="tooltip"
      style={{
        left: xPos,
        top: yPos,
        transform: `translate(${shiftX}, ${shiftY})`,
        maxWidth: Math.min(TOOLTIP_MAX_WIDTH, maxWidth),
        borderColor: color,
      }}
    >
      <div className="tooltip-title">{title}</div>
      <div className="tooltip-subtitle">{subtitle}</div>
      <dl className="tooltip-rows">
        {rows.map((row) => (
          // the wrapper is display: contents in the css, so the pair lands in the two-column grid
          <div key={row.label} className="tooltip-row">
            <dt>{row.label}</dt>
            <dd>
              {row.kind === "temperature" ? formatTemperature(row.value) : formatDifference(row.value)} °C
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

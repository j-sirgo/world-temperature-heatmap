import { useRef } from "react";
import { Heatmap } from "./Heatmap";
import type { HeatmapProps } from "./Heatmap";
import { useDimensions } from "./use-dimensions";

type ResponsiveHeatmapProps = Omit<HeatmapProps, "width" | "height">;

// wrapper: measures its div and passes the size to the chart. it does nothing else
export const ResponsiveHeatmap = (props: ResponsiveHeatmapProps) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartSize = useDimensions(chartRef);

  return (
    <div ref={chartRef} style={{ width: "100%", height: "100%" }}>
      <Heatmap width={chartSize.width} height={chartSize.height} {...props} />
    </div>
  );
};

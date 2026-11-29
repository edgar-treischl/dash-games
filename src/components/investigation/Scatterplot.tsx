import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { type DatasetObservation } from "../../data/datasets";
import {
  computeLinearRegressionWithCI,
  type RegressionPoint,
} from "../../utils/del_computeCI";
import { chartDomain } from "./chartDomain";

export interface ScatterplotProps {
  data: DatasetObservation[];
  xKey: keyof DatasetObservation;
  yKey: keyof DatasetObservation;
  xLabel: string;
  yLabel: string;
  xUnit: string;
  yUnit: string;
  ariaLabel?: string;
  showRegression?: boolean;
  colorKey?: keyof DatasetObservation; // Third variable for coloring points
  colorLabel?: string; // Label for the color variable
}

const tickStyle = { fill: "var(--noir-muted)", fontSize: 11 };
const tooltipStyle = {
  background: "var(--noir-surface)",
  border: "1px solid var(--noir-accent)",
  borderRadius: 5,
  color: "var(--noir-ink)",
};

export function Scatterplot({
  data,
  xKey,
  yKey,
  xLabel,
  yLabel,
  xUnit,
  yUnit,
  ariaLabel,
  showRegression = false,
  colorKey,
  colorLabel,
}: ScatterplotProps) {
  const colorValues = colorKey
    ? data.map((item) => item[colorKey]).filter((value): value is number =>
        typeof value === "number" && Number.isFinite(value)
      )
    : [];
  const colorMin = colorValues.length > 0 ? Math.min(...colorValues) : 0;
  const colorMax = colorValues.length > 0 ? Math.max(...colorValues) : 1;

  const getColor = (value: number) => {
    const position = colorMax === colorMin ? 0 : (value - colorMin) / (colorMax - colorMin);
    const stops = [
      { position: 0, color: [32, 10, 86] },
      { position: 0.375, color: [43, 131, 147] },
      { position: 0.75, color: [135, 189, 109] },
      { position: 1, color: [253, 231, 36] },
    ];
    const upperIndex = Math.max(1, stops.findIndex((stop) => position <= stop.position));
    const lower = stops[upperIndex - 1];
    const upper = stops[upperIndex];
    const fraction = (position - lower.position) / (upper.position - lower.position);
    const channels = lower.color.map((channel, index) =>
      Math.round(channel + fraction * (upper.color[index] - channel))
    );
    return `rgb(${channels.join(", ")})`;
  };

  const chartData = data.map((item) => {
    const colorValue = colorKey ? item[colorKey] : undefined;
    return {
      ...item,
      x: item[xKey] as number,
      y: item[yKey] as number,
      ...(colorKey && {
        fill: typeof colorValue === "number" && Number.isFinite(colorValue)
          ? getColor(colorValue)
          : "var(--noir-muted)",
      }),
    };
  });

  // Compute regression if requested
  const regressionData: RegressionPoint[] = showRegression
    ? computeLinearRegressionWithCI(
        chartData.map((d) => ({ x: d.x, y: d.y }))
      )
    : [];
  const xDomain = chartDomain(chartData.map((point) => point.x));
  const yDomain = chartDomain([
    ...chartData.map((point) => point.y),
    ...regressionData.flatMap((point) => point.band),
  ]);

  return (
    <div
      className="chart-container scatterplot-chart"
      role="img"
      aria-label={
        ariaLabel ||
        `Scatterplot showing ${yLabel} against ${xLabel}${
          showRegression
            ? " with linear regression line and 95% confidence band"
            : ""
        }${colorLabel ? ` colored by ${colorLabel}` : ""}. The observations are available in the data table below.`
      }
    >
      <ResponsiveContainer width="100%" height={450}>
        {showRegression ? (
          <ComposedChart
            data={regressionData}
            margin={{ top: 20, right: 25, bottom: 25, left: 0 }}
          >
            <CartesianGrid stroke="var(--noir-border)" strokeDasharray="3 3" />
            <XAxis
              type="number"
              dataKey="x"
              domain={xDomain}
              allowDataOverflow
              name={xLabel}
              stroke="var(--noir-muted)"
              tick={tickStyle}
              label={{
                value: `${xLabel} (${xUnit})`,
                position: "insideBottom",
                offset: -12,
                fill: "var(--noir-accent)",
                fontSize: 11,
              }}
            />
            <YAxis
              type="number"
              dataKey="y"
              domain={yDomain}
              allowDataOverflow
              name={yLabel}
              stroke="var(--noir-muted)"
              tick={tickStyle}
              width={50}
            />
            <Tooltip
              cursor={{ strokeDasharray: "3 3", stroke: "var(--noir-accent)" }}
              contentStyle={tooltipStyle}
              formatter={(value, name) => {
                if (name === "95% Confidence Band") {
                  return [];
                }
                if (typeof value !== "number") return [value, name];
                if (name === "trend") {
                  return [`${(value as number).toFixed(2)} ${yUnit}`, "Linear Fit"];
                }
                return [value.toFixed(2), name];
              }}
              labelFormatter={(_, payload) => payload?.[0]?.payload?.month ?? ""}
            />
            <Area
              type="monotone"
              dataKey="band"
              stroke="none"
              fill="var(--noir-muted)"
              fillOpacity={0.15}
              name="95% Confidence Band"
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="trend"
              stroke="var(--noir-muted)"
              strokeWidth={2}
              dot={false}
              name="Linear Fit"
              isAnimationActive={false}
            />
            <Scatter
              name="Monthly observations"
              data={chartData}
              fill="var(--noir-accent)"
              isAnimationActive={false}
            />
          </ComposedChart>
        ) : (
          <ScatterChart
            data={chartData}
            margin={{ top: 20, right: 25, bottom: 25, left: 0 }}
          >
            <CartesianGrid stroke="var(--noir-border)" strokeDasharray="3 3" />
            <XAxis
              type="number"
              dataKey="x"
              domain={xDomain}
              allowDataOverflow
              name={xLabel}
              stroke="var(--noir-muted)"
              tick={tickStyle}
              label={{
                value: `${xLabel} (${xUnit})`,
                position: "insideBottom",
                offset: -12,
                fill: "var(--noir-accent)",
                fontSize: 11,
              }}
            />
            <YAxis
              type="number"
              dataKey="y"
              domain={yDomain}
              allowDataOverflow
              name={yLabel}
              stroke="var(--noir-muted)"
              tick={tickStyle}
              width={50}
            />
            <Tooltip
              cursor={{ strokeDasharray: "3 3", stroke: "var(--noir-accent)" }}
              contentStyle={tooltipStyle}
              formatter={(value, name) => {
                if (typeof value !== "number") return [value, name];
                const formatted = (value as number).toFixed(2);
                if (name === "y" || name === yLabel) {
                  return [`${formatted} ${yUnit}`, yLabel];
                }
                return [formatted, name];
              }}
              labelFormatter={(_, payload) => payload?.[0]?.payload?.month ?? ""}
            />
            <Scatter
              name="Monthly observations"
              data={chartData}
              fill="var(--noir-accent)"
              isAnimationActive={false}
            />
          </ScatterChart>
        )}
      </ResponsiveContainer>
      {colorKey && colorLabel && colorValues.length > 0 && (
        <div className="chart-color-legend">
          <p className="legend-label">{colorLabel}</p>
          <div className="legend-gradient">
            <div className="legend-gradient-bar" />
            <div className="legend-labels">
              <span className="legend-value">{colorMin}</span>
              <span className="legend-value">{colorMax}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

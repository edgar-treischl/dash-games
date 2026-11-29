import { useState } from "react";
import { ArrowLeft, ChartScatter } from "lucide-react";
import { motion } from "motion/react";

import { Scatterplot } from "../components/investigation/Scatterplot";
import { StratifiedScatterplot } from "../components/investigation/StratifiedScatterplot";
import { variables, variableLabels, variableUnits, type VariableId } from "../components/investigation/variables";
import { datasets } from "../data/datasets";
import { cases } from "../data/cases";
import { useGameStore } from "../store/gameStore";
import { pearsonCorrelation } from "../components/investigation/correlation";

export function EffectExplorer() {
  const selectedCaseId = useGameStore((state) => state.selectedCaseId);
  const returnToHeadquarters = useGameStore((state) => state.returnToHeadquarters);
  const openRegressionExplorer = useGameStore((state) => state.openRegressionExplorer);
  const gameCase = cases.find((item) => item.id === selectedCaseId);
  const dataset = datasets.find((item) => item.id === gameCase?.datasetId);

  const [xKey, setXKey] = useState<VariableId>("digital_devices");
  const [yKey, setYKey] = useState<VariableId>("math_performance");
  const [colorKey, setColorKey] = useState<VariableId | undefined>();
  const [showRegression, setShowRegression] = useState(false);
  const [viewMode, setViewMode] = useState<"colored" | "stratified">("colored");

  if (!gameCase || !selectedCaseId) {
    return (
      <main className="headquarters">
        <button className="back-button" onClick={returnToHeadquarters}>
          <ArrowLeft size={16} /> BACK
        </button>
        <p>Investigation not found.</p>
      </main>
    );
  }

  if (!dataset) {
    return (
      <main className="headquarters">
        <button className="back-button" onClick={returnToHeadquarters}>
          <ArrowLeft size={16} /> HEADQUARTERS
        </button>
        <h1>Effect explorer</h1>
        <p>No dataset is available for this case yet.</p>
      </main>
    );
  }

  const chartData = dataset.observations;
  const chartDescription = `${variableLabels[yKey]} against ${variableLabels[xKey]}`;
  const correlation = pearsonCorrelation(chartData.map((item) => ({ x: item[xKey], y: item[yKey] })));

  return (
    <motion.main
      className="effect-explorer"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
    >
      <button className="back-button" onClick={returnToHeadquarters}>
        <ArrowLeft size={16} /> HEADQUARTERS
      </button>

      <header className="evidence-heading">
        <span className="eyebrow">CASE #{gameCase.number} / EFFECT EXPLORER</span>
        <h1>Effect explorer</h1>
        <p>Compare two variables and investigate their relationship.</p>
      </header>

      <section className="effect-workspace" aria-label="Effect exploration">
        <div className="effect-layout">
          <aside className="effect-controls" aria-label="Variable selection and analysis options">
            <div className="effect-variables">
              <h2>Select variables</h2>
              <fieldset className="control-group">
                <legend className="sr-only">Axis selection</legend>
                <div>
                  <label htmlFor="x-variable">Horizontal axis</label>
                  <select
                    id="x-variable"
                    value={xKey}
                    onChange={(event) => setXKey(event.target.value as VariableId)}
                    className="effect-select"
                  >
                    {variables.map((id) => (
                      <option key={id} value={id}>{variableLabels[id]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="y-variable">Vertical axis</label>
                  <select
                    id="y-variable"
                    value={yKey}
                    onChange={(event) => setYKey(event.target.value as VariableId)}
                    className="effect-select"
                  >
                    {variables.map((id) => (
                      <option key={id} value={id}>{variableLabels[id]}</option>
                    ))}
                  </select>
                </div>
              </fieldset>
            </div>

            <div className="effect-options">
              <h3>Analysis options</h3>
              <fieldset className="control-group">
                <legend className="sr-only">Visualization options</legend>
                <div>
                  <label htmlFor="color-variable">Color by</label>
                  <select
                    id="color-variable"
                    value={colorKey || ""}
                    onChange={(event) => setColorKey(event.target.value ? (event.target.value as VariableId) : undefined)}
                    className="effect-select"
                  >
                    <option value="">None</option>
                    {variables.map((id) => (
                      <option key={id} value={id}>{variableLabels[id]}</option>
                    ))}
                  </select>
                </div>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={showRegression}
                    onChange={(e) => setShowRegression(e.target.checked)}
                  />
                  <span>Show regression line & 95% CI</span>
                </label>
              </fieldset>
            </div>

            <div className="effect-view-mode">
              <h3>Visualization mode</h3>
              <div className="view-mode-buttons">
                <button
                  className={`view-mode-btn ${viewMode === "colored" ? "active" : ""}`}
                  onClick={() => setViewMode("colored")}
                >
                  Colored Points
                </button>
                <button
                  className={`view-mode-btn ${viewMode === "stratified" ? "active" : ""}`}
                  onClick={() => setViewMode("stratified")}
                  disabled={!colorKey}
                >
                  Stratified View
                </button>
              </div>
            </div>

            <div className="effect-correlation-panel">
              <div className="correlation-block">
                <p className="correlation-label">Pearson r</p>
                <p className={correlation === null ? "correlation-unavailable" : "correlation-value"}>
                  {correlation === null ? "—" : correlation.toFixed(2)}
                </p>
                {correlation === null && (
                  <p className="correlation-note">
                    Requires variation in both variables.
                  </p>
                )}
              </div>
            </div>
          </aside>

          <div className="effect-results">
            <div className="effect-chart-heading">
              <div>
                <h2>{chartDescription}</h2>
                <p>Horizontal: {variableLabels[xKey]} ({variableUnits[xKey]}) · Vertical: {variableLabels[yKey]} ({variableUnits[yKey]})</p>
                {viewMode === "stratified" && colorKey && (
                  <p className="chart-subheading">
                    Split by {variableLabels[colorKey]} to compare relationships across groups
                  </p>
                )}
              </div>
              <ChartScatter size={22} aria-hidden="true" />
            </div>

            {viewMode === "colored" ? (
              <Scatterplot
                data={chartData}
                xKey={xKey}
                yKey={yKey}
                xLabel={variableLabels[xKey]}
                yLabel={variableLabels[yKey]}
                xUnit={variableUnits[xKey]}
                yUnit={variableUnits[yKey]}
                showRegression={showRegression}
                colorKey={colorKey}
                colorLabel={colorKey ? variableLabels[colorKey] : undefined}
                ariaLabel={`Scatterplot showing ${chartDescription}${
                  showRegression
                    ? " with linear regression line and 95% confidence band"
                    : ""
                }${colorKey ? ` colored by ${variableLabels[colorKey]}` : ""}.`}
              />
            ) : colorKey ? (
              <StratifiedScatterplot
                data={chartData}
                xKey={xKey}
                yKey={yKey}
                stratifyKey={colorKey}
                xLabel={variableLabels[xKey]}
                yLabel={variableLabels[yKey]}
                stratifyLabel={variableLabels[colorKey]}
                xUnit={variableUnits[xKey]}
                yUnit={variableUnits[yKey]}
                showRegression={showRegression}
                ariaLabel={`Stratified scatterplots showing ${chartDescription}, split by ${
                  variableLabels[colorKey]
                }${
                  showRegression
                    ? " with linear regression lines and 95% confidence bands"
                    : ""
                }`}
              />
            ) : (
              <p className="explorer-info">Select a variable to color by to use Stratified View</p>
            )}

            <p className="chart-info">
              {chartData.length} school observations. Axes are scaled to the data and may not start at zero.
            </p>

            <button className="next-button" onClick={openRegressionExplorer}>
              Next: Regression Analysis →
            </button>
          </div>
        </div>
      </section>

      <style>{`
        .effect-explorer {
          max-width: 1500px;
          margin: 0 auto;
          padding: 32px clamp(18px, 3.5vw, 48px) 48px;
        }

        .effect-explorer .back-button {
          padding-bottom: 12px;
        }

        .effect-explorer .evidence-heading {
          padding: 16px 0 22px;
        }

        .effect-explorer .evidence-heading h1 {
          font-size: clamp(32px, 3.5vw, 48px);
        }

        .effect-explorer .evidence-heading p {
          margin-bottom: 0;
        }

        .effect-workspace {
          border-top: 1px solid var(--noir-border);
        }

        .effect-layout {
          display: grid;
          grid-template-columns: minmax(280px, 2fr) minmax(0, 3fr);
          gap: clamp(24px, 3vw, 48px);
          padding-top: 28px;
        }

        .effect-controls {
          padding-right: 24px;
          border-right: 1px solid var(--noir-border);
        }

        .effect-variables {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .effect-variables h2 {
          margin: 0;
          color: var(--noir-ink);
          font: 600 16px var(--font-sans);
        }

        .effect-options {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 24px;
          padding-top: 20px;
          border-top: 1px solid var(--noir-border);
        }

        .effect-options h3 {
          margin: 0;
          color: var(--noir-ink);
          font: 600 15px var(--font-sans);
        }

        .effect-view-mode {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid var(--noir-border);
        }

        .effect-view-mode h3 {
          margin: 0;
          color: var(--noir-ink);
          font: 600 15px var(--font-sans);
        }

        .control-group {
          margin: 0;
          padding: 0;
          border: 0;
        }

        .control-group > div {
          margin-bottom: 12px;
        }

        .control-group > div:last-child {
          margin-bottom: 0;
        }

        .control-group label {
          display: block;
          margin-bottom: 6px;
          color: var(--noir-muted);
          font-size: 13px;
          font-weight: 600;
        }

        .effect-select {
          width: 100%;
          padding: 10px 8px;
          border: 1px solid var(--noir-border);
          background: var(--noir-surface);
          color: var(--noir-ink);
          border-radius: 3px;
          font: 14px var(--font-sans);
        }

        .effect-select:focus {
          outline: 2px solid var(--noir-accent);
          outline-offset: 2px;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--noir-ink);
          font-size: 14px;
          cursor: pointer;
          margin-top: 8px;
        }

        .checkbox-label input {
          margin: 0;
          accent-color: var(--noir-accent);
        }

        .view-mode-buttons {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .view-mode-btn {
          padding: 10px 12px;
          border: 1px solid var(--noir-border);
          border-radius: 3px;
          background: var(--noir-bg);
          color: var(--noir-muted);
          font: 13px var(--font-sans);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .view-mode-btn:hover:not(:disabled) {
          border-color: var(--noir-accent);
          color: var(--noir-accent);
          background: rgba(214, 139, 72, 0.08);
        }

        .view-mode-btn.active {
          border-color: var(--noir-accent);
          background: var(--noir-accent);
          color: var(--noir-bg);
          font-weight: 500;
        }

        .view-mode-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .effect-correlation-panel {
          display: grid;
          grid-template-columns: 1fr;
          gap: 12px;
          margin-top: 24px;
        }

        .correlation-block {
          border-top: 2px solid var(--noir-border);
          padding: 12px 0 0;
        }

        .correlation-label {
          font-size: 11px;
          color: var(--noir-muted);
          font-weight: 600;
          margin: 0 0 6px 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .correlation-value {
          font-size: 15px;
          font-weight: 600;
          color: var(--noir-ink);
          margin: 0;
          font-family: "DM Mono", monospace;
        }

        .correlation-unavailable {
          font-size: 15px;
          font-weight: 600;
          color: var(--noir-muted);
          margin: 0;
        }

        .correlation-note {
          font-size: 12px;
          color: var(--noir-muted);
          margin: 6px 0 0 0;
          line-height: 1.5;
        }

        .effect-results {
          min-width: 0;
        }

        .effect-chart-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 20px;
        }

        .effect-chart-heading h2 {
          font: 600 21px var(--font-sans);
          color: var(--noir-ink);
          margin: 0 0 4px 0;
        }

        .effect-chart-heading p {
          font-size: 14px;
          color: var(--noir-muted);
          margin: 0;
        }

        .chart-subheading {
          margin: 8px 0 0 !important;
          color: var(--noir-muted);
          font-size: 12px;
          font-style: italic;
        }

        .explorer-info {
          padding: 20px;
          color: var(--noir-muted);
          font-size: 14px;
          text-align: center;
          background: var(--noir-panel);
          border-radius: 3px;
        }

        .chart-info {
          margin: 16px 0 0;
          color: var(--noir-muted);
          font-size: 13px;
        }

        .next-button {
          margin-top: 24px;
          padding: 12px 24px;
          border: 1px solid var(--noir-accent);
          background: var(--noir-accent);
          color: white;
          border-radius: 4px;
          font: 12px var(--font-mono);
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .next-button:hover {
          opacity: 0.9;
        }

        .next-button:focus-visible {
          outline: 2px solid var(--noir-accent);
          outline-offset: 2px;
        }

        @media (max-width: 800px) {
          .effect-layout {
            grid-template-columns: 1fr;
            gap: 24px;
          }

          .effect-controls {
            padding: 0 0 24px;
            border-right: 0;
            border-bottom: 1px solid var(--noir-border);
          }
        }

        .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border-width: 0;
        }
      `}</style>
    </motion.main>
  );
}

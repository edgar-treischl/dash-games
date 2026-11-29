import { useState } from "react";
import { ArrowLeft, TrendingUp } from "lucide-react";
import { motion } from "motion/react";

import { variableLabels } from "../components/investigation/variables";
import { cases } from "../data/cases";
import { useGameStore } from "../store/gameStore";
import regressionResultsData from "../data/regression_results_by_confounder.json";

type ConfoundrKey = "social_index" | "school_size" | "teacher_experience" | "school_type" | "social_group";

const controlVariables: Record<ConfoundrKey, { label: string; reason: string }> = {
  social_index: {
    label: variableLabels.social_index,
    reason: "A school's social context may be related to both its resources and its students' results.",
  },
  school_size: {
    label: variableLabels.school_size,
    reason: "School size may be related to both available devices and learning conditions.",
  },
  teacher_experience: {
    label: variableLabels.teacher_experience,
    reason: "Teacher experience may be related to how schools use resources and to student performance.",
  },
  school_type: {
    label: "Schultyp",
    reason: "Different school types may differ in both their resources and their student populations.",
  },
  social_group: {
    label: "Soziale Gruppe",
    reason: "Social groups may differ in both access to resources and learning opportunities.",
  },
};

interface RegressionModel {
  model: string;
  estimate: number;
  conf_low: number;
  conf_high: number;
  p_value: number;
  significant: boolean;
  r_squared: number;
  n: number;
}

interface ConfoundingAnalysis {
  coefficient_change_percent: number;
  interpretation: string;
}

interface RegressionResults {
  unadjusted: RegressionModel;
  adjusted: RegressionModel;
  confounding: ConfoundingAnalysis;
}

export function RegressionExplorer() {
  const selectedCaseId = useGameStore((state) => state.selectedCaseId);
  const returnToHeadquarters = useGameStore((state) => state.returnToHeadquarters);
  const gameCase = cases.find((item) => item.id === selectedCaseId);

  const [selectedConfounder, setSelectedConfounder] = useState<ConfoundrKey | "">("");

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

  // Every comparison uses the same unadjusted baseline.
  const unadjusted = regressionResultsData.social_index.unadjusted;
  const results: RegressionResults | null = selectedConfounder
    ? regressionResultsData[selectedConfounder]
    : null;

  return (
    <motion.main
      className="regression-explorer"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
    >
      <button className="back-button" onClick={returnToHeadquarters}>
        <ArrowLeft size={16} /> HEADQUARTERS
      </button>

      <header className="evidence-heading">
        <span className="eyebrow">CASE #{gameCase.number} / REGRESSION ANALYSIS</span>
        <h1>Regression Explorer</h1>
        <p>Investigate whether other factors change the observed relationship.</p>
      </header>

      <section className="regression-workspace" aria-label="Regression analysis">
        <div className="regression-layout">
          <aside className="regression-controls" aria-label="Regression controls and statistics">
            <div className="regression-variables">
              <h2>Adjust the model</h2>
              <div className="model-explanation">
                <p>
                  This regression estimates how mathematics scores vary with digital devices per 100
                  students, the relationship at the heart of this case.
                </p>
                <p>
                  Start without a control, then add a potential confounder to compare the estimates.
                  A change can suggest an alternative explanation, but it does not prove causation.
                </p>
              </div>
              <div>
                <label htmlFor="confounder-select">Control for</label>
                <select
                  id="confounder-select"
                  value={selectedConfounder}
                  onChange={(e) => setSelectedConfounder(e.target.value as ConfoundrKey | "")}
                  className="confounder-select"
                >
                  <option value="">No control</option>
                  {(Object.keys(controlVariables) as ConfoundrKey[]).map((key) => (
                    <option key={key} value={key}>{controlVariables[key].label}</option>
                  ))}
                </select>
              </div>
              <div className="confounder-info">
                {selectedConfounder ? (
                  <p>{controlVariables[selectedConfounder].reason} Compare the adjusted estimate with the unadjusted one.</p>
                ) : (
                  <p>The unadjusted model includes only digital devices. Choose a control to explore another possible explanation.</p>
                )}
              </div>
            </div>
            <div className="regression-stats-panel">
                <div className="stat-block">
                  <h3>Unadjusted Model</h3>
                  <p className="stat-label">Coefficient</p>
                  <p className="stat-value">{unadjusted.estimate.toFixed(4)}</p>
                  <p className="stat-label">95% CI</p>
                  <p className="stat-value ci">
                    [{unadjusted.conf_low.toFixed(4)}, {unadjusted.conf_high.toFixed(4)}]
                  </p>
                  <p className="stat-label">p-value</p>
                  <p className={`stat-value ${unadjusted.p_value < 0.05 ? "significant" : ""}`}>
                    {unadjusted.p_value.toFixed(4)}
                    {unadjusted.p_value < 0.05 ? " *" : ""}
                  </p>
                  <p className="stat-label">R²</p>
                  <p className="stat-value">{unadjusted.r_squared.toFixed(3)}</p>
                </div>

                {results && (
                <div className="stat-block">
                  <h3>Adjusted Model</h3>
                  <p className="stat-label">Coefficient</p>
                  <p className="stat-value">{results.adjusted.estimate.toFixed(4)}</p>
                  <p className="stat-label">95% CI</p>
                  <p className="stat-value ci">
                    [{results.adjusted.conf_low.toFixed(4)}, {results.adjusted.conf_high.toFixed(4)}]
                  </p>
                  <p className="stat-label">p-value</p>
                  <p className={`stat-value ${results.adjusted.p_value < 0.05 ? "significant" : ""}`}>
                    {results.adjusted.p_value.toFixed(4)}
                    {results.adjusted.p_value < 0.05 ? " *" : ""}
                  </p>
                  <p className="stat-label">R²</p>
                  <p className="stat-value">{results.adjusted.r_squared.toFixed(3)}</p>
                </div>
                )}

                {results && selectedConfounder && (
                <div className="stat-block confounding">
                  <h3>Comparing the models</h3>
                  <p className="stat-label">Coefficient Change</p>
                  <p
                    className={`stat-value ${
                      results.confounding.coefficient_change_percent > 0 ? "positive" : "negative"
                    }`}
                  >
                    {results.confounding.coefficient_change_percent > 0 ? "+" : ""}
                    {results.confounding.coefficient_change_percent.toFixed(1)}%
                  </p>
                  <p className="stat-label">Size of change</p>
                  <p className={`stat-value ${results.confounding.interpretation.toLowerCase()}`}>
                    {results.confounding.interpretation}
                  </p>
                  <p className="confounding-explanation">
                    {getConfoundingExplanation(
                      results.confounding.coefficient_change_percent,
                      unadjusted.estimate,
                      results.adjusted.estimate,
                      selectedConfounder
                    )}
                  </p>
                </div>
                )}
            </div>
          </aside>

          <div className="regression-results">
            <div className="regression-chart-heading">
              <div>
                <h2>{results ? "Coefficient comparison" : "Unadjusted coefficient"}</h2>
                <p>Association between digital devices and math performance</p>
              </div>
              <TrendingUp size={22} aria-hidden="true" />
            </div>

            <div className="coefficient-plot-container">
              <DotAndWhiskerPlot unadjusted={unadjusted} adjusted={results?.adjusted} />
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .regression-explorer {
          max-width: 1500px;
          margin: 0 auto;
          padding: 32px clamp(18px, 3.5vw, 48px) 48px;
        }

        .regression-explorer .back-button {
          padding-bottom: 12px;
        }

        .regression-explorer .evidence-heading {
          padding: 16px 0 22px;
        }

        .regression-explorer .evidence-heading h1 {
          font-size: clamp(32px, 3.5vw, 48px);
        }

        .regression-explorer .evidence-heading p {
          margin-bottom: 0;
        }

        .regression-workspace {
          border-top: 1px solid var(--noir-border);
        }

        .regression-layout {
          display: grid;
          grid-template-columns: minmax(320px, 2fr) minmax(0, 3fr);
          gap: clamp(24px, 3vw, 48px);
          padding-top: 28px;
        }

        .regression-controls {
          padding-right: 24px;
          border-right: 1px solid var(--noir-border);
        }

        .regression-variables {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .regression-variables h2 {
          margin: 0;
          color: var(--noir-ink);
          font: 600 16px var(--font-sans);
        }

        .regression-variables label {
          display: block;
          margin-bottom: 8px;
          color: var(--noir-muted);
          font-size: 13px;
        }

        .confounder-select {
          width: 100%;
          padding: 11px 8px;
          border: 1px solid var(--noir-border);
          background: var(--noir-surface);
          color: var(--noir-ink);
          border-radius: 3px;
          font: 14px var(--font-sans);
        }

        .confounder-info {
          border-top: 1px solid var(--noir-border);
          padding-top: 16px;
        }

        .confounder-info p {
          font-size: 13px;
          color: var(--noir-muted);
          margin: 0;
          line-height: 1.6;
        }

        .model-explanation p {
          margin: 0 0 10px;
          color: var(--noir-muted);
          font-size: 13px;
          line-height: 1.6;
        }

        .model-explanation p:last-child {
          margin-bottom: 0;
        }

        .regression-results {
          min-width: 0;
        }

        .regression-chart-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 18px;
          color: var(--noir-accent-dark);
        }

        .regression-chart-heading h2 {
          font: 600 21px var(--font-sans);
          color: var(--noir-ink);
          margin: 0 0 4px 0;
        }

        .regression-chart-heading p {
          font-size: 14px;
          color: var(--noir-muted);
          margin: 0;
        }

        .coefficient-plot-container {
          background: var(--noir-surface);
          border: 1px solid var(--noir-border);
          border-radius: 4px;
          padding: clamp(16px, 3vw, 32px);
        }

        .regression-stats-panel {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
          margin-top: 24px;
        }

        .stat-block {
          border-top: 2px solid var(--noir-border);
          padding: 14px 0 0;
        }

        .stat-block h3 {
          font-size: 14px;
          font-weight: 600;
          color: var(--noir-ink);
          margin: 0 0 8px 0;
        }

        .stat-label {
          font-size: 12px;
          color: var(--noir-muted);
          margin: 8px 0 2px 0;
        }

        .stat-value {
          font-size: 14px;
          font-weight: 600;
          color: var(--noir-ink);
          margin: 0 0 4px 0;
          font-family: "DM Mono", monospace;
        }

        .stat-value.ci {
          font-size: 12px;
          overflow-wrap: anywhere;
        }

        .stat-value.significant {
          color: #006f50;
        }

        .stat-value.positive {
          color: #006f50;
        }

        .stat-value.negative {
          color: #a04b16;
        }

        .stat-value.substantial,
        .stat-value.moderate,
        .stat-value.minimal,
        .stat-value.negligible {
          color: var(--noir-accent-dark);
        }

        .stat-block.confounding {
          grid-column: 1 / -1;
        }

        .confounding-explanation {
          max-width: 75ch;
          font-size: 13px;
          color: var(--noir-muted);
          margin: 8px 0 0 0;
          line-height: 1.6;
        }

        @media (max-width: 800px) {
          .regression-layout {
            grid-template-columns: 1fr;
            gap: 24px;
          }

          .regression-controls {
            display: contents;
          }

          .regression-variables {
            gap: 12px;
            padding-bottom: 20px;
            border-bottom: 1px solid var(--noir-border);
          }

          .regression-stats-panel {
            order: 2;
            margin-top: 0;
          }
        }

        @media (max-width: 360px) {
          .regression-stats-panel {
            grid-template-columns: 1fr;
          }

          .stat-block.confounding {
            grid-column: 1;
          }
        }
      `}</style>
    </motion.main>
  );
}

// ============================================================
// Dot-and-Whisker Plot Component
// ============================================================

function DotAndWhiskerPlot({
  unadjusted,
  adjusted,
}: {
  unadjusted: RegressionModel;
  adjusted?: RegressionModel;
}) {
  const data = adjusted ? [unadjusted, adjusted] : [unadjusted];

  const allValues = data.flatMap((d) => [d.conf_low, d.estimate, d.conf_high]);
  const minVal = Math.min(...allValues, 0);
  const maxVal = Math.max(...allValues, 0);
  const range = maxVal - minVal || 1;

  const getXPosition = (value: number) => {
    return 55 + ((value - minVal) / range) * 490;
  };

  return (
    <div className="dot-whisker-plot">
      <div className="plot-legend" aria-hidden="true">
        <span><i className="legend-unadjusted" /> Unadjusted</span>
        {adjusted && <span><i className="legend-adjusted" /> Adjusted</span>}
        <span><i className="legend-zero" /> No effect</span>
      </div>
      <svg
        viewBox="0 0 600 270"
        role="img"
        aria-label={`Regression coefficients with 95% confidence intervals. Unadjusted: ${unadjusted.estimate.toFixed(4)}, interval ${unadjusted.conf_low.toFixed(4)} to ${unadjusted.conf_high.toFixed(4)}.${adjusted ? ` Adjusted: ${adjusted.estimate.toFixed(4)}, interval ${adjusted.conf_low.toFixed(4)} to ${adjusted.conf_high.toFixed(4)}.` : ""}`}
      >
        {[minVal, (minVal + maxVal) / 2, maxVal].map((val, i) => (
          <line
            key={`grid-${i}`}
            x1={getXPosition(val)}
            y1="24"
            x2={getXPosition(val)}
            y2="220"
            stroke="#d3dfe2"
            strokeWidth="1"
          />
        ))}
        <line x1={getXPosition(0)} y1="24" x2={getXPosition(0)} y2="220" stroke="#59676b" strokeWidth="2" strokeDasharray="5 6" />

        {data.map((model, idx) => {
          const y = adjusted ? 80 + idx * 90 : 125;
          const xMin = getXPosition(model.conf_low);
          const xMid = getXPosition(model.estimate);
          const xMax = getXPosition(model.conf_high);
          const color = idx === 0 ? "#00698e" : "#aa501c";

          return (
            <g key={`model-${idx}`}>
              <line x1={xMin} y1={y} x2={xMax} y2={y} stroke={color} strokeWidth="4" />
              <line x1={xMin} y1={y - 9} x2={xMin} y2={y + 9} stroke={color} strokeWidth="3" />
              <line x1={xMax} y1={y - 9} x2={xMax} y2={y + 9} stroke={color} strokeWidth="3" />
              <circle cx={xMid} cy={y} r="8" fill={color} stroke="var(--noir-surface)" strokeWidth="2" />
              <text
                x={xMid}
                y={y - 20}
                fontSize="16"
                fill="#252a2d"
                fontFamily="DM Mono, monospace"
                textAnchor="middle"
              >
                {model.estimate.toFixed(4)}
              </text>
            </g>
          );
        })}

        <line x1="55" y1="220" x2="545" y2="220" stroke="#87999e" strokeWidth="1" />
        {[minVal, (minVal + maxVal) / 2, maxVal].map((val, i) => (
          <g key={`tick-${i}`}>
            <line
              x1={getXPosition(val)}
              y1="220"
              x2={getXPosition(val)}
              y2="227"
              stroke="#87999e"
              strokeWidth="1"
            />
            <text
              x={getXPosition(val)}
              y="251"
              fontSize="16"
              fill="#59676b"
              textAnchor="middle"
              fontFamily="DM Mono, monospace"
            >
              {val.toFixed(2)}
            </text>
          </g>
        ))}
      </svg>
      <p className="plot-caption">Regression coefficient and 95% confidence interval</p>

      <style>{`
        .dot-whisker-plot {
          font-family: var(--font-sans);
          max-width: 660px;
          margin: 0 auto;
        }

        .plot-legend {
          display: flex;
          flex-wrap: wrap;
          gap: 12px 24px;
          color: var(--noir-ink);
          font-size: 13px;
        }

        .plot-legend span {
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .plot-legend i {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #00698e;
        }

        .plot-legend .legend-adjusted {
          background: #aa501c;
        }

        .plot-legend .legend-zero {
          width: 16px;
          height: 0;
          border-top: 2px dashed #59676b;
          border-radius: 0;
          background: none;
        }

        .dot-whisker-plot svg {
          display: block;
          width: 100%;
          max-height: 300px;
          margin: 12px auto 0;
        }

        .plot-caption {
          margin: 0;
          color: var(--noir-muted);
          font-size: 12px;
          text-align: center;
        }

        @media (max-width: 600px) {
          .dot-whisker-plot svg text {
            font-size: 20px;
          }
        }
      `}</style>
    </div>
  );
}

// ============================================================
// Utility Functions
// ============================================================

function getConfoundingExplanation(
  changePercent: number,
  unadjustedCoef: number,
  adjustedCoef: number,
  confounder: ConfoundrKey
): string {
  const confLabel = controlVariables[confounder].label;
  const signFlipped = (unadjustedCoef > 0) !== (adjustedCoef > 0);

  if (Math.abs(changePercent) > 50) {
    if (signFlipped) {
      return `The estimated association reverses direction after controlling for ${confLabel}. This substantial change suggests the original relationship may be confounded, but does not establish a causal effect.`;
    }
    return `The estimate changes substantially (${Math.abs(changePercent).toFixed(1)}%) after controlling for ${confLabel}. This suggests the original association may be confounded, but does not establish why.`;
  }

  if (Math.abs(changePercent) > 20) {
    return `The estimate changes moderately (${Math.abs(changePercent).toFixed(1)}%) after controlling for ${confLabel}. Consider what else might explain the association.`;
  }

  return `The estimate remains largely unchanged (${Math.abs(changePercent).toFixed(1)}%) after controlling for ${confLabel}. This alone does not rule out other explanations.`;
}

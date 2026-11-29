import { useState } from "react";
import { ArrowLeft, BarChart3 } from "lucide-react";
import { motion } from "motion/react";

import { HistogramComponent } from "../components/investigation/HistogramComponent";
import { BoxplotComponent } from "../components/investigation/BoxplotComponent";
import { variables, variableLabels, variableUnits, type VariableId } from "../components/investigation/variables";
import { datasets } from "../data/datasets";
import { cases } from "../data/cases";
import { useGameStore } from "../store/gameStore";

export function DataExplorer() {
  const selectedCaseId = useGameStore((state) => state.selectedCaseId);
  const returnToHeadquarters = useGameStore((state) => state.returnToHeadquarters);
  const gameCase = cases.find((item) => item.id === selectedCaseId);
  const dataset = datasets.find((item) => item.id === gameCase?.datasetId);

  const [selectedVariable, setSelectedVariable] = useState<VariableId>("digital_devices");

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
        <h1>Variable analysis</h1>
        <p>No dataset is available for this case yet.</p>
      </main>
    );
  }

  const chartData = dataset.observations;

  return (
    <motion.main
      className="data-explorer"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
    >
      <button className="back-button" onClick={returnToHeadquarters}>
        <ArrowLeft size={16} /> HEADQUARTERS
      </button>

      <header className="evidence-heading">
        <span className="eyebrow">CASE #{gameCase.number} / DATA EXPLORER</span>
        <h1>Data explorer</h1>
        <p>Explore individual variables and their distributions.</p>
      </header>

      <section className="data-workspace" aria-label="Data exploration">
        <div className="data-layout">
          <aside className="data-controls" aria-label="Variable selection">
            <div className="data-variables">
              <h2>Select a variable</h2>
              <fieldset className="explorer-choice">
                <legend className="sr-only">Available variables</legend>
                <div className="variable-options">
                  {variables.map((id) => (
                    <label key={id} className="explorer-option">
                      <input
                        type="radio"
                        name="variable-selection"
                        value={id}
                        checked={selectedVariable === id}
                        onChange={() => setSelectedVariable(id)}
                      />
                      <span>{variableLabels[id]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="data-info-panel">
              <div className="info-block">
                <p className="info-label">Unit</p>
                <p className="info-value">{variableUnits[selectedVariable]}</p>
              </div>
              <div className="info-block">
                <p className="info-label">Schools</p>
                <p className="info-value">{chartData.length}</p>
              </div>
            </div>
          </aside>

          <div className="data-results">
            <div className="data-chart-heading">
              <div>
                <h2>{variableLabels[selectedVariable]}</h2>
                <p>Distribution of values across {chartData.length} schools</p>
              </div>
              <BarChart3 size={22} aria-hidden="true" />
            </div>

            <div className="chart-container">
              <HistogramComponent
                data={chartData}
                dataKey={selectedVariable}
                dataLabel={variableLabels[selectedVariable]}
                dataUnit={variableUnits[selectedVariable]}
                ariaLabel={`Histogram showing distribution of ${variableLabels[selectedVariable]}. The observations are available in the data table below.`}
                bins={20}
              />
            </div>

            <div className="stats-section">
              <h3>Summary statistics</h3>
              <BoxplotComponent
                data={chartData}
                dataKey={selectedVariable}
                dataLabel={variableLabels[selectedVariable]}
                dataUnit={variableUnits[selectedVariable]}
              />
            </div>

            <details className="chart-data">
              <summary>View all data</summary>
              <div className="chart-table-scroll">
                <table>
                  <caption>{dataset.title}: {variableLabels[selectedVariable]}</caption>
                  <thead>
                    <tr>
                      <th scope="col">School</th>
                      <th scope="col">{variableLabels[selectedVariable]} ({variableUnits[selectedVariable]})</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dataset.observations.map((observation) => (
                      <tr key={observation.school_id}>
                        <th scope="row">{observation.school_id}</th>
                        <td>{observation[selectedVariable]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </div>
        </div>
      </section>

      <style>{`
        .data-explorer {
          max-width: 1500px;
          margin: 0 auto;
          padding: 32px clamp(18px, 3.5vw, 48px) 48px;
        }

        .data-explorer .back-button {
          padding-bottom: 12px;
        }

        .data-explorer .evidence-heading {
          padding: 16px 0 22px;
        }

        .data-explorer .evidence-heading h1 {
          font-size: clamp(32px, 3.5vw, 48px);
        }

        .data-explorer .evidence-heading p {
          margin-bottom: 0;
        }

        .data-workspace {
          border-top: 1px solid var(--noir-border);
        }

        .data-layout {
          display: grid;
          grid-template-columns: minmax(280px, 2fr) minmax(0, 3fr);
          gap: clamp(24px, 3vw, 48px);
          padding-top: 28px;
        }

        .data-controls {
          padding-right: 24px;
          border-right: 1px solid var(--noir-border);
        }

        .data-variables {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .data-variables h2 {
          margin: 0;
          color: var(--noir-ink);
          font: 600 16px var(--font-sans);
        }

        .explorer-choice {
          margin: 0;
          padding: 0;
          border: 0;
        }

        .variable-options {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .explorer-option {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          color: var(--noir-ink);
          font: 14px var(--font-sans);
          cursor: pointer;
        }

        .explorer-option input {
          margin: 2px 0 0;
          accent-color: var(--noir-accent);
        }

        .data-results {
          min-width: 0;
        }

        .data-chart-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 20px;
        }

        .data-chart-heading h2 {
          font: 600 21px var(--font-sans);
          color: var(--noir-ink);
          margin: 0 0 4px 0;
        }

        .data-chart-heading p {
          font-size: 14px;
          color: var(--noir-muted);
          margin: 0;
        }

        .data-info-panel {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
          margin-top: 24px;
        }

        .info-block {
          border-top: 2px solid var(--noir-border);
          padding: 12px 0 0;
        }

        .info-label {
          font-size: 11px;
          color: var(--noir-muted);
          font-weight: 600;
          margin: 0 0 6px 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .info-value {
          font-size: 15px;
          font-weight: 600;
          color: var(--noir-ink);
          margin: 0;
          font-family: "DM Mono", monospace;
        }

        .chart-container {
          position: relative;
          width: 100%;
          height: 450px;
          min-height: 450px;
          display: flex;
          flex-direction: column;
        }

        .stats-section {
          margin-top: 32px;
        }

        .stats-section h3 {
          font-size: 15px;
          font-weight: 600;
          color: var(--noir-ink);
          margin: 0 0 16px 0;
        }

        @media (max-width: 800px) {
          .data-layout {
            grid-template-columns: 1fr;
            gap: 24px;
          }

          .data-controls {
            padding: 0 0 24px;
            border-right: 0;
            border-bottom: 1px solid var(--noir-border);
          }

          .data-info-panel {
            margin-top: 20px;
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

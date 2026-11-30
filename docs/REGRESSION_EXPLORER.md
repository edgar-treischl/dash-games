# Regression Explorer - Quick Reference

## Overview
The Regression Explorer shows how **controlling for confounding variables changes regression coefficients**, teaching students about Simpson's Paradox and confounding effects.

## User Interaction

### 1. Select a Confounder
Dropdown menu with 5 options:
- **social_index** (Sozialindex) - SES measure
- **school_size** (Schulgröße) - Number of students
- **teacher_experience** (Lehrerfahrung) - Years of experience
- **school_type** (Schultyp) - Categorical: Mittelschule/Gymnasium
- **social_group** (Soziale Gruppe) - Categorical: Niedrig/Mittel/Hoch

### 2. View Results
Three panels show:
1. **Unadjusted Model**: Digital devices effect WITHOUT controlling for confounder
2. **Adjusted Model**: Digital devices effect AFTER controlling for confounder
3. **Confounding Analysis**: % change, interpretation, explanation

### 3. Dot-and-Whisker Plot
Visual comparison:
- **Blue dot** = Unadjusted coefficient
- **Orange dot** = Adjusted coefficient
- **Whiskers** = 95% confidence intervals
- **Dashed red line** = Null effect (x=0)

## Data Generation

To regenerate regression results after updating `src/data/confounder.json`:

```bash
python3 compute_regression_results.py
```

This script:
1. Reads `src/data/confounder.json` (180 schools)
2. Fits 5 pairs of regression models
3. Exports results to `src/data/regression_results_by_confounder.json`

## Key Results

| Variable | Change | Interpretation | Story |
|----------|--------|---|---|
| **social_index** | -106% | **Substantial** | Strong SES confounding - sign flip! |
| **social_group** | -68% | **Substantial** | Categorical SES also confounds |
| **school_size** | +11% | **Minimal** | No real confounding |
| **teacher_experience** | +2% | **Negligible** | No confounding |
| **school_type** | -3% | **Negligible** | No confounding |

## Pedagogical Goal

Students learn:
1. **Correlation ≠ Causation**: Raw data shows positive link between devices and math
2. **Simpson's Paradox**: When you control for SES, the relationship disappears or reverses
3. **Confounding Variables**: Wealth drives both device spending AND student achievement
4. **Statistical Control**: Regression lets you "hold constant" a confounding variable

## Technical Details

- **Language**: TypeScript + React
- **Visualization**: Custom SVG (no external chart library for this plot)
- **Data Format**: JSON with pre-computed regression statistics
- **Model Computation**: Pure Python with no external dependencies
- **Components**:
  - `RegressionExplorer.tsx`: Main component
  - `DotAndWhiskerPlot()`: SVG visualization
  - `regression_results_by_confounder.json`: Data file

## Responsive Behavior

- **Desktop**: Side-by-side layout (sidebar + content)
- **Tablet**: Stacked layout
- **Mobile**: Full-width with collapsible sidebar

## Future Enhancements

- Add residual scatter plot (relationship after removing confounder)
- Show interaction terms
- Export results as CSV
- Add coefficient change timeline (slider through confounders)

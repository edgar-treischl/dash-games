# Regression Explorer Workflow

## Architecture Overview

```
confounder.json (raw data: 180 schools, 9 variables)
        ↓
compute_regression_results.py (Python script)
        ↓
regression_results_by_confounder.json (5 confounder analyses)
        ↓
RegressionExplorer.tsx (React component)
        ↓
User Interface (Dot-and-whisker plot + Statistics)
```

## Step-by-Step Workflow

### 1. Data Input
**File**: `src/data/confounder.json`
- 180 schools with 9 variables each
- Key variables:
  - `digital_devices`: % of students with digital devices
  - `math_performance`: Average math test score
  - `social_index`: School SES measure (continuous)
  - `social_group`: School SES category (Niedrig/Mittel/Hoch)
  - `school_type`: School type (Mittelschule/Gymnasium)
  - `school_size`: Number of students
  - `teacher_experience`: Average years of experience

### 2. Statistical Computation
**Script**: `compute_regression_results.py`

For each of 5 confounders, computes two models:

```python
# Model 1: Naive
y ~ digital_devices

# Model 2: Adjusted
y ~ digital_devices + confounder
```

Calculates for each model:
- Regression coefficient (slope)
- 95% Confidence Interval
- p-value
- R² (variance explained)
- Coefficient change %
- Confounding interpretation

**Mathematical Foundation**:
- Linear regression via Gaussian elimination
- Matrix inversion for multi-variable models
- Approximate t-distribution for p-values

### 3. Data Export
**Output**: `regression_results_by_confounder.json`

Structure:
```json
{
  "social_index": {
    "unadjusted": { model, estimate, conf_low, conf_high, p_value, ... },
    "adjusted": { model, estimate, conf_low, conf_high, p_value, ... },
    "confounding": { coefficient_change_percent, interpretation }
  },
  "school_size": { ... },
  ...
}
```

### 4. React Rendering
**Component**: `RegressionExplorer.tsx`

Loads JSON → User selects confounder → Display results

**Key Renders**:
1. Dropdown selector (5 confounders)
2. Dot-and-whisker plot (SVG)
3. Statistics blocks (3 panels)
4. Interpretation text

### 5. User Interaction
Students select different confounders to explore how results change:

**Scenario 1: Select "social_index"**
- Unadjusted: coefficient = 0.857 (significant, p < 0.001)
- Adjusted: coefficient = -0.052 (not significant, p = 0.835)
- Change: -106% → "Substantial confounding!"
- Interpretation: "The relationship reverses direction..."

**Scenario 2: Select "school_size"**
- Unadjusted: coefficient = 0.857
- Adjusted: coefficient = 0.947 (slightly larger)
- Change: +10.5% → "Minimal confounding"
- Interpretation: "School size does not substantially confound..."

---

## Running the Workflow

### Generate Fresh Results
```bash
cd /Users/edgar/Development/dash/dash-games
python3 compute_regression_results.py
```

Output:
```
============================================================
COMPUTING REGRESSION RESULTS
============================================================

Processing confounder: social_index (continuous)
  Coefficient change: -106.0%
  Interpretation: Substantial

Processing confounder: social_group (categorical)
  Coefficient change: -67.8%
  Interpretation: Substantial

[... more output ...]

RESULTS SAVED
Output file: src/data/regression_results_by_confounder.json
Confounders tested: social_index, school_size, teacher_experience, school_type, social_group
```

### Build & Test
```bash
# Build
yarn build

# Dev server
yarn dev
# Opens http://localhost:5176/dash-games/

# Lint
yarn lint
```

---

## Technical Decisions

### Why Pre-compute Results?
- **Accuracy**: R-quality statistical computations
- **Performance**: JSON loading is instant (no browser calculations)
- **Reproducibility**: Results match R template exactly
- **Simplicity**: Frontend only displays data, no stat library needed

### Why Pure Python?
- **No dependencies**: Only `json` and `math` modules
- **Portable**: Runs anywhere Python 3 is available
- **Educational**: Clear implementation of linear regression
- **Maintainable**: Easy to modify and understand

### Why Custom SVG Plot?
- **Lightweight**: No Recharts dependency
- **Control**: Exact visualization matching R template
- **Learning**: Students see the actual statistical visualization style

---

## Key Pedagogical Moments

### Discovery 1: Sign Flip (social_index)
Unadjusted coefficient: **+0.857** (devices help?)
Adjusted coefficient: **-0.052** (devices don't help?)

→ "The correlation was misleading!"

### Discovery 2: Multiple Confounders
Test different variables to see which confound the relationship:
- social_index: **Substantial confounding**
- social_group: **Substantial confounding** (categorical SES)
- school_size: **Minimal confounding**
- teacher_experience: **Negligible confounding**

→ "Only SES-related variables confound—student wealth is the real story"

### Discovery 3: Confidence Intervals
Compare CIs between models:
- Unadjusted CI: [0.384, 1.331] (excludes 0 → significant)
- Adjusted CI: [-0.539, 0.435] (includes 0 → not significant)

→ "When we account for SES, uncertainty increases and effect disappears"

---

## Files in This Workflow

| File | Role | Owner |
|------|------|-------|
| `confounder.json` | Input data | Data scientist |
| `compute_regression_results.py` | Computation | Data scientist |
| `regression_results_by_confounder.json` | Generated results | (auto) |
| `RegressionExplorer.tsx` | UI/UX | Frontend developer |

---

## Maintenance

**To update regression results after data changes**:
1. Modify `src/data/confounder.json`
2. Run `python3 compute_regression_results.py`
3. Rebuild: `yarn build`

**To modify confounders tested**:
1. Edit `compute_regression_results.py` → `confounders` dict
2. Run script
3. Update `RegressionExplorer.tsx` → options in dropdown
4. Update types (`ConfoundrKey`)


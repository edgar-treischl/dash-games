#!/usr/bin/env python3
"""
Compute regression results using pure Python (no external dependencies).
Implements basic linear regression statistics, including handling of categorical variables.
"""

import json
import math
from typing import Dict, List, Any


def load_json(path: str) -> List[Dict]:
    """Load JSON data."""
    with open(path) as f:
        return json.load(f)


def mean(values: List[float]) -> float:
    """Calculate mean."""
    return sum(values) / len(values) if values else 0


def simple_linear_regression(x: List[float], y: List[float]) -> Dict[str, float]:
    """
    Fit simple linear regression y ~ x and return statistics.
    """
    n = len(x)
    mean_x = mean(x)
    mean_y = mean(y)
    
    # Calculate slope
    numerator = sum((x[i] - mean_x) * (y[i] - mean_y) for i in range(n))
    denominator = sum((x[i] - mean_x) ** 2 for i in range(n))
    
    if denominator == 0:
        return None
    
    b = numerator / denominator  # slope
    a = mean_y - b * mean_x  # intercept
    
    # Predictions and residuals
    y_pred = [a + b * xi for xi in x]
    residuals = [y[i] - y_pred[i] for i in range(n)]
    
    # Residual sum of squares
    rss = sum(r ** 2 for r in residuals)
    
    # Mean squared error
    mse = rss / (n - 2)
    
    # Standard error of slope
    se = math.sqrt(mse / denominator)
    
    # t-statistic
    t_stat = b / se if se > 0 else 0
    
    # Approximate p-value using t-distribution
    df = n - 2
    if abs(t_stat) < 1.96:
        p_value = 2 * (1 - 0.5 * (1 + t_stat / math.sqrt(t_stat ** 2 + df)))
    else:
        p_value = 2 * math.exp(-0.717 * abs(t_stat) + 0.416 * abs(t_stat) ** 2)
    p_value = max(0, min(1, p_value))
    
    # 95% confidence interval
    t_crit_95 = 1.96
    conf_low = b - t_crit_95 * se
    conf_high = b + t_crit_95 * se
    
    # R-squared
    ss_tot = sum((y[i] - mean_y) ** 2 for i in range(n))
    r_squared = 1 - (rss / ss_tot) if ss_tot > 0 else 0
    
    return {
        "estimate": b,
        "conf_low": conf_low,
        "conf_high": conf_high,
        "p_value": p_value,
        "significant": p_value < 0.05,
        "r_squared": r_squared,
        "n": n,
    }


def encode_categorical(values: List[str]) -> Dict[str, Any]:
    """
    Encode categorical variable using contrast coding.
    Returns dict with encoded values and reference category.
    """
    unique_vals = list(set(values))
    unique_vals.sort()
    
    if len(unique_vals) == 1:
        return None
    
    # Use first category as reference
    reference = unique_vals[0]
    
    # Create dummy variable (0 for reference, 1 for others; we'll use mean-centered)
    encoded = []
    for val in values:
        if val == reference:
            encoded.append(0.0)
        else:
            # Simple dummy: 1 for non-reference
            encoded.append(1.0)
    
    return {
        "encoded": encoded,
        "reference": reference,
        "categories": unique_vals,
    }


def multiple_linear_regression(X: List[List[float]], y: List[float]) -> Dict[str, float]:
    """
    Fit multiple linear regression y ~ X using normal equations.
    Returns statistics for the first predictor only.
    """
    n = len(y)
    k = len(X[0])  # number of predictors
    
    # Build design matrix with intercept
    A = [[1.0] + X[i] for i in range(n)]
    
    # Compute A^T * A
    ATA = [[0.0] * (k + 1) for _ in range(k + 1)]
    for i in range(k + 1):
        for j in range(k + 1):
            ATA[i][j] = sum(A[r][i] * A[r][j] for r in range(n))
    
    # Compute A^T * y
    ATy = [sum(A[r][i] * y[r] for r in range(n)) for i in range(k + 1)]
    
    # Solve using Gaussian elimination
    beta = gaussian_elimination(ATA, ATy)
    
    if beta is None:
        return None
    
    # Predictions and residuals
    y_pred = [beta[0] + sum(beta[j + 1] * X[i][j] for j in range(k)) for i in range(n)]
    residuals = [y[i] - y_pred[i] for i in range(n)]
    
    # Residual sum of squares
    rss = sum(r ** 2 for r in residuals)
    
    # Mean squared error
    mse = rss / (n - k - 1)
    
    # Variance-covariance matrix
    var_covar = matrix_inverse(ATA)
    if var_covar is None:
        return None
    
    # Standard error for first predictor
    se = math.sqrt(mse * var_covar[1][1])
    
    # t-statistic and p-value
    t_stat = beta[1] / se if se > 0 else 0
    df = n - k - 1
    
    if abs(t_stat) < 1.96:
        p_value = 2 * (1 - 0.5 * (1 + t_stat / math.sqrt(t_stat ** 2 + df)))
    else:
        p_value = 2 * math.exp(-0.717 * abs(t_stat) + 0.416 * abs(t_stat) ** 2)
    p_value = max(0, min(1, p_value))
    
    # 95% CI
    t_crit_95 = 1.96
    conf_low = beta[1] - t_crit_95 * se
    conf_high = beta[1] + t_crit_95 * se
    
    # R-squared
    mean_y = mean(y)
    ss_tot = sum((y[i] - mean_y) ** 2 for i in range(n))
    r_squared = 1 - (rss / ss_tot) if ss_tot > 0 else 0
    
    return {
        "estimate": beta[1],
        "conf_low": conf_low,
        "conf_high": conf_high,
        "p_value": p_value,
        "significant": p_value < 0.05,
        "r_squared": r_squared,
        "n": n,
    }


def gaussian_elimination(A: List[List[float]], b: List[float]) -> List[float]:
    """Solve linear system using Gaussian elimination."""
    n = len(A)
    
    # Create augmented matrix
    M = [A[i][:] + [b[i]] for i in range(n)]
    
    # Forward elimination
    for i in range(n):
        # Find pivot
        max_row = i
        for k in range(i + 1, n):
            if abs(M[k][i]) > abs(M[max_row][i]):
                max_row = k
        
        # Swap rows
        M[i], M[max_row] = M[max_row], M[i]
        
        # Check for singular matrix
        if abs(M[i][i]) < 1e-10:
            return None
        
        # Eliminate
        for k in range(i + 1, n):
            c = M[k][i] / M[i][i]
            for j in range(i, n + 1):
                M[k][j] -= c * M[i][j]
    
    # Back substitution
    x = [0.0] * n
    for i in range(n - 1, -1, -1):
        x[i] = M[i][n]
        for j in range(i + 1, n):
            x[i] -= M[i][j] * x[j]
        x[i] /= M[i][i]
    
    return x


def matrix_inverse(A: List[List[float]]) -> List[List[float]]:
    """Compute matrix inverse using Gaussian elimination."""
    n = len(A)
    
    # Create augmented matrix [A | I]
    M = [A[i][:] + [1.0 if i == j else 0.0 for j in range(n)] for i in range(n)]
    
    # Forward elimination
    for i in range(n):
        # Find pivot
        max_row = i
        for k in range(i + 1, n):
            if abs(M[k][i]) > abs(M[max_row][i]):
                max_row = k
        
        # Swap
        M[i], M[max_row] = M[max_row], M[i]
        
        if abs(M[i][i]) < 1e-10:
            return None
        
        # Scale
        factor = M[i][i]
        for j in range(2 * n):
            M[i][j] /= factor
        
        # Eliminate
        for k in range(n):
            if k != i:
                c = M[k][i]
                for j in range(2 * n):
                    M[k][j] -= c * M[i][j]
    
    # Extract inverse
    return [M[i][n:] for i in range(n)]


def main():
    # Load data
    data = load_json("src/data/confounder.json")
    
    print("\n" + "=" * 60)
    print("COMPUTING REGRESSION RESULTS")
    print("=" * 60)
    
    # Extract base variables
    digital_devices = [d["digital_devices"] for d in data]
    math_performance = [d["math_performance"] for d in data]
    
    # Confounders: mix of continuous and categorical
    confounders = {
        "social_index": "continuous",
        "school_size": "continuous",
        "teacher_experience": "continuous",
        "school_type": "categorical",
        "social_group": "categorical",
    }
    
    all_results = {}
    
    for confounder, confounder_type in confounders.items():
        print(f"\nProcessing confounder: {confounder} ({confounder_type})")
        
        # Model 1: Unadjusted
        unadjusted = simple_linear_regression(digital_devices, math_performance)
        
        if unadjusted is None:
            print(f"  ERROR: Could not compute unadjusted model")
            continue
        
        # Model 2: Adjusted with confounder
        if confounder_type == "continuous":
            confounder_values = [d[confounder] for d in data]
            X = [[digital_devices[i], confounder_values[i]] for i in range(len(data))]
        else:  # categorical
            confounder_raw = [d[confounder] for d in data]
            encoded = encode_categorical(confounder_raw)
            if encoded is None:
                print(f"  ERROR: Cannot encode categorical variable {confounder}")
                continue
            X = [[digital_devices[i], encoded["encoded"][i]] for i in range(len(data))]
        
        adjusted = multiple_linear_regression(X, math_performance)
        
        if adjusted is None:
            print(f"  ERROR: Could not compute adjusted model")
            continue
        
        # Confounding analysis
        coef_change_percent = (
            (adjusted["estimate"] - unadjusted["estimate"]) / 
            abs(unadjusted["estimate"])
        ) * 100
        
        if abs(coef_change_percent) > 50:
            interpretation = "Substantial"
        elif abs(coef_change_percent) > 20:
            interpretation = "Moderate"
        elif abs(coef_change_percent) > 5:
            interpretation = "Minimal"
        else:
            interpretation = "Negligible"
        
        print(f"  Coefficient change: {coef_change_percent:.1f}%")
        print(f"  Interpretation: {interpretation}")
        
        # Store results
        all_results[confounder] = {
            "unadjusted": {
                "model": "Without confounder",
                "estimate": round(unadjusted["estimate"], 7),
                "conf_low": round(unadjusted["conf_low"], 7),
                "conf_high": round(unadjusted["conf_high"], 7),
                "p_value": round(unadjusted["p_value"], 10),
                "significant": unadjusted["significant"],
                "r_squared": round(unadjusted["r_squared"], 4),
                "n": unadjusted["n"],
            },
            "adjusted": {
                "model": f"With {confounder}",
                "estimate": round(adjusted["estimate"], 7),
                "conf_low": round(adjusted["conf_low"], 7),
                "conf_high": round(adjusted["conf_high"], 7),
                "p_value": round(adjusted["p_value"], 10),
                "significant": adjusted["significant"],
                "r_squared": round(adjusted["r_squared"], 4),
                "n": adjusted["n"],
            },
            "confounding": {
                "coefficient_change_percent": round(coef_change_percent, 1),
                "interpretation": interpretation,
            }
        }
    
    # Save results
    output_path = "src/data/regression_results_by_confounder.json"
    with open(output_path, "w") as f:
        json.dump(all_results, f, indent=2)
    
    print("\n" + "=" * 60)
    print("RESULTS SAVED")
    print("=" * 60)
    print(f"Output file: {output_path}")
    print(f"Confounders tested: {', '.join(confounders.keys())}")
    print("=" * 60 + "\n")


if __name__ == "__main__":
    main()

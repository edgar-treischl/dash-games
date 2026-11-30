#!/usr/bin/env Rscript

# Load required packages
library(jsonlite)
library(dplyr)
library(broom)

# Import the confounder dataset
data_confounder <- fromJSON("src/data/confounder.json")
df <- data.frame(data_confounder)

# ============================================================
# Compute Model 1: Unadjusted (digital_devices only)
# ============================================================
model_1 <- lm(
  math_performance ~ digital_devices,
  data = df
)

# Extract coefficients and stats for digital_devices
coef_1 <- tidy(model_1, conf.int = TRUE) %>%
  filter(term == "digital_devices")

r2_1 <- glance(model_1)$r.squared

# ============================================================
# Compute Model 2: Adjusted (+ social_index)
# ============================================================
model_2 <- lm(
  math_performance ~ digital_devices + social_index,
  data = df
)

# Extract coefficients and stats for digital_devices
coef_2 <- tidy(model_2, conf.int = TRUE) %>%
  filter(term == "digital_devices")

r2_2 <- glance(model_2)$r.squared

# ============================================================
# Compile results for JSON export
# ============================================================

results <- list(
  unadjusted = list(
    model = "Model 1: Without social_index",
    estimate = coef_1$estimate[[1]],
    conf_low = coef_1$conf.low[[1]],
    conf_high = coef_1$conf.high[[1]],
    p_value = coef_1$p.value[[1]],
    significant = coef_1$p.value[[1]] < 0.05,
    r_squared = round(r2_1, 4),
    n = nrow(df)
  ),
  adjusted = list(
    model = "Model 2: With social_index",
    estimate = coef_2$estimate[[1]],
    conf_low = coef_2$conf.low[[1]],
    conf_high = coef_2$conf.high[[1]],
    p_value = coef_2$p.value[[1]],
    significant = coef_2$p.value[[1]] < 0.05,
    r_squared = round(r2_2, 4),
    n = nrow(df)
  )
)

# Calculate confounding intensity
coef_change <- ((results$adjusted$estimate - results$unadjusted$estimate) / 
                abs(results$unadjusted$estimate)) * 100

results$confounding <- list(
  coefficient_change_percent = round(coef_change, 1),
  interpretation = if (abs(coef_change) > 50) {
    "Substantial"
  } else if (abs(coef_change) > 20) {
    "Moderate"
  } else if (abs(coef_change) > 5) {
    "Minimal"
  } else {
    "Negligible"
  }
)

# ============================================================
# Save to JSON
# ============================================================
output_path <- "src/data/regression_results.json"
write_json(results, output_path, pretty = TRUE)

cat("\n")
cat(paste(rep("=", 60), collapse = ""), "\n")
cat("REGRESSION RESULTS COMPUTED AND SAVED\n")
cat(paste(rep("=", 60), collapse = ""), "\n")
cat("Output file:", output_path, "\n")
cat("\nUnadjusted Model:\n")
cat("  Coefficient:", results$unadjusted$estimate, "\n")
cat("  95% CI: [", results$unadjusted$conf_low, ", ", results$unadjusted$conf_high, "]\n")
cat("  p-value:", results$unadjusted$p_value, "\n")
cat("  R²:", results$unadjusted$r_squared, "\n")
cat("\nAdjusted Model:\n")
cat("  Coefficient:", results$adjusted$estimate, "\n")
cat("  95% CI: [", results$adjusted$conf_low, ", ", results$adjusted$conf_high, "]\n")
cat("  p-value:", results$adjusted$p_value, "\n")
cat("  R²:", results$adjusted$r_squared, "\n")
cat("\nConfounding Analysis:\n")
cat("  Coefficient change:", results$confounding$coefficient_change_percent, "%\n")
cat("  Intensity:", results$confounding$interpretation, "\n")
cat(paste(rep("=", 60), collapse = ""), "\n")

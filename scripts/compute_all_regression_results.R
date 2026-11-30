#!/usr/bin/env Rscript

# Load required packages
library(jsonlite)
library(dplyr)
library(broom)

# Import the confounder dataset
data_confounder <- fromJSON("src/data/confounder.json")
df <- data.frame(data_confounder)

# List of potential confounders
confounders <- c("social_index", "school_size", "teacher_experience")

# ============================================================
# Compute regressions for each confounder
# ============================================================

all_results <- list()

for (confounder in confounders) {
  cat("\nProcessing confounder:", confounder, "\n")
  
  # Model 1: Unadjusted
  model_1 <- lm(
    math_performance ~ digital_devices,
    data = df
  )
  
  coef_1 <- tidy(model_1, conf.int = TRUE) %>%
    filter(term == "digital_devices")
  
  r2_1 <- glance(model_1)$r.squared
  
  # Model 2: Adjusted with confounder
  formula_str <- paste("math_performance ~ digital_devices +", confounder)
  model_2 <- lm(as.formula(formula_str), data = df)
  
  coef_2 <- tidy(model_2, conf.int = TRUE) %>%
    filter(term == "digital_devices")
  
  r2_2 <- glance(model_2)$r.squared
  
  # Compile results
  coefficient_change <- ((coef_2$estimate[[1]] - coef_1$estimate[[1]]) / 
                          abs(coef_1$estimate[[1]])) * 100
  
  interpretation <- if (abs(coefficient_change) > 50) {
    "Substantial"
  } else if (abs(coefficient_change) > 20) {
    "Moderate"
  } else if (abs(coefficient_change) > 5) {
    "Minimal"
  } else {
    "Negligible"
  }
  
  all_results[[confounder]] <- list(
    unadjusted = unbox(list(
      model = "Without confounder",
      estimate = round(coef_1$estimate[[1]], 7),
      conf_low = round(coef_1$conf.low[[1]], 7),
      conf_high = round(coef_1$conf.high[[1]], 7),
      p_value = round(coef_1$p.value[[1]], 10),
      significant = coef_1$p.value[[1]] < 0.05,
      r_squared = round(r2_1, 4),
      n = nrow(df)
    )),
    adjusted = unbox(list(
      model = paste("With", confounder),
      estimate = round(coef_2$estimate[[1]], 7),
      conf_low = round(coef_2$conf.low[[1]], 7),
      conf_high = round(coef_2$conf.high[[1]], 7),
      p_value = round(coef_2$p.value[[1]], 10),
      significant = coef_2$p.value[[1]] < 0.05,
      r_squared = round(r2_2, 4),
      n = nrow(df)
    )),
    confounding = unbox(list(
      coefficient_change_percent = round(coefficient_change, 1),
      interpretation = interpretation
    ))
  )
  
  cat("  Coefficient change:", round(coefficient_change, 1), "%\n")
  cat("  Interpretation:", interpretation, "\n")
}

# ============================================================
# Save to JSON
# ============================================================

output_path <- "src/data/regression_results_by_confounder.json"
write_json(all_results, output_path, pretty = TRUE)

cat("\n")
cat(paste(rep("=", 60), collapse = ""), "\n")
cat("ALL REGRESSION RESULTS COMPUTED AND SAVED\n")
cat(paste(rep("=", 60), collapse = ""), "\n")
cat("Output file:", output_path, "\n")
cat("Confounders tested:", paste(confounders, collapse = ", "), "\n")
cat(paste(rep("=", 60), collapse = ""), "\n")

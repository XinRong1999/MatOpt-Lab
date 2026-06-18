function isMlNumericColumn(column) {
  return column && column.type === "number";
}

function mlColumnByName(project, name) {
  return project.columns.find((column) => column.name === name);
}

function currentMlSettings(project) {
  const numericFeatures = project.columns
    .filter((column) => isMlNumericColumn(column) && column.role !== "target")
    .map((column) => column.name);
  const target = project.columns.find((column) => isMlNumericColumn(column) && column.role === "target")
    || project.columns.find(isMlNumericColumn);
  const settings = project.mlSettings || {};
  return {
    task: settings.task || "regression",
    features: Array.isArray(settings.features) && settings.features.length ? settings.features : numericFeatures,
    target: settings.target || target?.name || "",
    model: settings.model || "linearRegression",
    trainTestSplit: Number(settings.trainTestSplit || 0.8),
    standardize: settings.standardize !== false,
    advanced: Boolean(settings.advanced),
    gprLengthScale: Number(settings.gprLengthScale || GPR_DEFAULTS.lengthScale),
    gprSignalVariance: Number(settings.gprSignalVariance || GPR_DEFAULTS.signalVariance),
    gprNoiseVariance: Number(settings.gprNoiseVariance ?? GPR_DEFAULTS.noiseVariance),
    gprJitter: Number(settings.gprJitter ?? GPR_DEFAULTS.jitter),
    gprMode: settings.gprMode || "optimized",
    gprOptimizationIterations: Number(settings.gprOptimizationIterations || GPR_DEFAULTS.optimizationIterations),
    gprOptimizationSeed: String(settings.gprOptimizationSeed || "MatOptLab-GPR"),
    gprStandardizeTarget: settings.gprStandardizeTarget !== false
  };
}

function mlOptionTags(values, selected, labelFor = (value) => value) {
  return values.map((value) => `
    <option value="${escapeHtml(value)}" ${String(value) === String(selected) ? "selected" : ""}>${escapeHtml(labelFor(value))}</option>
  `).join("");
}

function renderFeatureCheckboxes(columns, selectedFeatures, t) {
  const selected = new Set(selectedFeatures);
  return columns.map((column) => `
    <label class="checkbox-row">
      <input type="checkbox" name="features" value="${escapeHtml(column.name)}" ${selected.has(column.name) ? "checked" : ""}>
      <span>${escapeHtml(column.name)}</span>
    </label>
  `).join("");
}

function regressionRows(project, featureNames, targetName) {
  const featureColumns = featureNames.map((name) => mlColumnByName(project, name));
  const targetColumn = mlColumnByName(project, targetName);
  if (!featureColumns.every(Boolean) || !targetColumn) return [];

  return project.rows.map((row) => {
    const x = featureColumns.map((column) => Number(row.cells?.[column.id]));
    const y = Number(row.cells?.[targetColumn.id]);
    if (x.some((value) => Number.isNaN(value)) || Number.isNaN(y)) return null;
    return { x, y };
  }).filter(Boolean);
}

function seededShuffleIndices(length) {
  const indices = Array.from({ length }, (_, index) => index);
  let seed = 246813579;
  for (let index = indices.length - 1; index > 0; index -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const swapIndex = seed % (index + 1);
    [indices[index], indices[swapIndex]] = [indices[swapIndex], indices[index]];
  }
  return indices;
}

function solveLinearSystem(matrix, rhs) {
  const n = rhs.length;
  const augmented = matrix.map((row, index) => [...row, rhs[index]]);

  for (let column = 0; column < n; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < n; row += 1) {
      if (Math.abs(augmented[row][column]) > Math.abs(augmented[pivot][column])) pivot = row;
    }
    if (Math.abs(augmented[pivot][column]) < 1e-12) {
      throw new Error("Linear regression could not solve this dataset.");
    }
    [augmented[column], augmented[pivot]] = [augmented[pivot], augmented[column]];

    const divisor = augmented[column][column];
    for (let item = column; item <= n; item += 1) {
      augmented[column][item] /= divisor;
    }

    for (let row = 0; row < n; row += 1) {
      if (row === column) continue;
      const factor = augmented[row][column];
      for (let item = column; item <= n; item += 1) {
        augmented[row][item] -= factor * augmented[column][item];
      }
    }
  }

  return augmented.map((row) => row[n]);
}

function fitLinearRegression(trainRows, featureCount) {
  const size = featureCount + 1;
  const normal = Array.from({ length: size }, () => Array(size).fill(0));
  const rhs = Array(size).fill(0);

  for (const row of trainRows) {
    const values = [1, ...row.x];
    for (let i = 0; i < size; i += 1) {
      rhs[i] += values[i] * row.y;
      for (let j = 0; j < size; j += 1) {
        normal[i][j] += values[i] * values[j];
      }
    }
  }

  for (let index = 1; index < size; index += 1) {
    normal[index][index] += 1e-8;
  }

  return solveLinearSystem(normal, rhs);
}

function standardizeRows(rows, means, stds) {
  return rows.map((row) => ({
    ...row,
    x: row.x.map((value, index) => (value - means[index]) / stds[index])
  }));
}

function numericUniqueValues(values) {
  return Array.from(new Set(values.map((value) => Number(value)).filter(Number.isFinite)))
    .sort((left, right) => left - right);
}

function buildRegressionFeatureStats(rows, featureCount, means) {
  return Array.from({ length: featureCount }, (_, featureIndex) => {
    const values = rows.map((row) => Number(row.x[featureIndex])).filter(Number.isFinite);
    const uniqueValues = numericUniqueValues(values);
    const fallback = Number.isFinite(means[featureIndex]) ? means[featureIndex] : 0;
    return {
      min: uniqueValues.length ? uniqueValues[0] : fallback,
      max: uniqueValues.length ? uniqueValues[uniqueValues.length - 1] : fallback,
      mean: fallback,
      uniqueValues,
      uniqueCount: uniqueValues.length,
      integerLike: uniqueValues.every((value) => Math.abs(value - Math.round(value)) < 1e-9)
    };
  });
}

function predictLinearRegression(model, values) {
  return model.coefficients.reduce((sum, coefficient, index) => {
    const rawValue = Number(values[index]);
    const value = model.standardize
      ? (rawValue - model.means[index]) / model.stds[index]
      : rawValue;
    return sum + coefficient * value;
  }, model.intercept);
}

function canPredictRegressionModel(model) {
  return model?.task === "regression" && ["linearRegression", "gaussianProcessRegression"].includes(model.model);
}

function predictRegressionModel(model, values) {
  if (model.model === "gaussianProcessRegression") {
    return predictGaussianProcessRegression(model, values);
  }
  return {
    predicted: predictLinearRegression(model, values),
    uncertainty: null
  };
}

function regressionMetrics(points) {
  const actuals = points.map((point) => point.actual);
  const meanActual = actuals.reduce((sum, value) => sum + value, 0) / actuals.length;
  const sse = points.reduce((sum, point) => sum + (point.actual - point.predicted) ** 2, 0);
  const sst = points.reduce((sum, point) => sum + (point.actual - meanActual) ** 2, 0);
  return {
    r2: sst ? 1 - sse / sst : 0,
    mae: points.reduce((sum, point) => sum + Math.abs(point.residual), 0) / points.length,
    rmse: Math.sqrt(sse / points.length)
  };
}

function trainRegressionModel(project, settings) {
  const rows = regressionRows(project, settings.features, settings.target);
  if (settings.features.length < 1 || !settings.target || rows.length < Math.max(8, settings.features.length + 3)) {
    throw new Error("Not enough complete numeric rows.");
  }

  const trainRatio = Math.min(0.9, Math.max(0.5, Number(settings.trainTestSplit) || 0.8));
  const indices = seededShuffleIndices(rows.length);
  const trainCount = Math.max(settings.features.length + 2, Math.floor(rows.length * trainRatio));
  const trainRowsRaw = indices.slice(0, trainCount).map((index) => rows[index]);
  const testRowsRaw = indices.slice(trainCount).map((index) => rows[index]);
  const testRows = testRowsRaw.length ? testRowsRaw : trainRowsRaw.slice(-Math.max(1, Math.ceil(rows.length * 0.2)));
  const featureCount = settings.features.length;
  const means = Array(featureCount).fill(0);
  const stds = Array(featureCount).fill(1);

  for (let featureIndex = 0; featureIndex < featureCount; featureIndex += 1) {
    means[featureIndex] = trainRowsRaw.reduce((sum, row) => sum + row.x[featureIndex], 0) / trainRowsRaw.length;
    const variance = trainRowsRaw.reduce((sum, row) => sum + (row.x[featureIndex] - means[featureIndex]) ** 2, 0) / trainRowsRaw.length;
    stds[featureIndex] = Math.sqrt(variance) || 1;
  }

  const modelType = settings.model === "gaussianProcessRegression" ? "gaussianProcessRegression" : "linearRegression";
  const shouldStandardizeFeatures = modelType === "gaussianProcessRegression" || Boolean(settings.standardize);
  const trainRows = shouldStandardizeFeatures ? standardizeRows(trainRowsRaw, means, stds) : trainRowsRaw;
  const featureStats = buildRegressionFeatureStats(rows, featureCount, means);
  const model = {
    id: createId("model"),
    task: "regression",
    model: modelType,
    trainedAt: nowIso(),
    target: settings.target,
    features: [...settings.features],
    trainTestSplit: trainRatio,
    standardize: shouldStandardizeFeatures,
    means,
    stds,
    featureDefaults: means,
    featureStats,
    rowsUsed: rows.length,
    evaluation: []
  };

  if (model.model === "gaussianProcessRegression") {
    Object.assign(model, fitGaussianProcessRegression(trainRows, settings));
  } else {
    const solution = fitLinearRegression(trainRows, featureCount);
    model.intercept = solution[0];
    model.coefficients = solution.slice(1);
  }

  model.evaluation = testRows.map((row) => {
    const prediction = predictRegressionModel(model, row.x);
    const predicted = prediction.predicted;
    return {
      actual: row.y,
      predicted,
      residual: row.y - predicted,
      uncertainty: Number.isFinite(prediction.uncertainty) ? prediction.uncertainty : null,
      standardDeviation: Number.isFinite(prediction.standardDeviation) ? prediction.standardDeviation : null,
      lowerBound: Number.isFinite(prediction.uncertainty) ? predicted - prediction.uncertainty : null,
      upperBound: Number.isFinite(prediction.uncertainty) ? predicted + prediction.uncertainty : null
    };
  });
  model.metrics = regressionMetrics(model.evaluation);
  const uncertainties = model.evaluation
    .map((point) => point.uncertainty)
    .filter((value) => Number.isFinite(value));
  if (uncertainties.length) {
    model.metrics.averageUncertainty = uncertainties.reduce((sum, value) => sum + value, 0) / uncertainties.length;
  }
  return model;
}

async function trainRegressionModelWithProgress(project, settings, onProgress = () => {}) {
  if (settings.model !== "gaussianProcessRegression" || settings.gprMode === "fast") {
    return trainRegressionModel(project, settings);
  }

  const rows = regressionRows(project, settings.features, settings.target);
  if (settings.features.length < 1 || !settings.target || rows.length < Math.max(8, settings.features.length + 3)) {
    throw new Error("Not enough complete numeric rows.");
  }

  const trainRatio = Math.min(0.9, Math.max(0.5, Number(settings.trainTestSplit) || 0.8));
  const indices = seededShuffleIndices(rows.length);
  const trainCount = Math.max(settings.features.length + 2, Math.floor(rows.length * trainRatio));
  const trainRowsRaw = indices.slice(0, trainCount).map((index) => rows[index]);
  const testRowsRaw = indices.slice(trainCount).map((index) => rows[index]);
  const testRows = testRowsRaw.length ? testRowsRaw : trainRowsRaw.slice(-Math.max(1, Math.ceil(rows.length * 0.2)));
  const featureCount = settings.features.length;
  const means = Array(featureCount).fill(0);
  const stds = Array(featureCount).fill(1);

  for (let featureIndex = 0; featureIndex < featureCount; featureIndex += 1) {
    means[featureIndex] = trainRowsRaw.reduce((sum, row) => sum + row.x[featureIndex], 0) / trainRowsRaw.length;
    const variance = trainRowsRaw.reduce((sum, row) => sum + (row.x[featureIndex] - means[featureIndex]) ** 2, 0) / trainRowsRaw.length;
    stds[featureIndex] = Math.sqrt(variance) || 1;
  }

  const trainRows = standardizeRows(trainRowsRaw, means, stds);
  const validationRows = standardizeRows(testRows, means, stds);
  const featureStats = buildRegressionFeatureStats(rows, featureCount, means);
  const gprModel = await optimizeGaussianProcessRegression(trainRows, validationRows, settings, onProgress);
  const model = {
    id: createId("model"),
    task: "regression",
    model: "gaussianProcessRegression",
    trainedAt: nowIso(),
    target: settings.target,
    features: [...settings.features],
    trainTestSplit: trainRatio,
    standardize: true,
    means,
    stds,
    featureDefaults: means,
    featureStats,
    rowsUsed: rows.length,
    evaluation: [],
    ...gprModel
  };

  model.evaluation = testRows.map((row) => {
    const prediction = predictRegressionModel(model, row.x);
    const predicted = prediction.predicted;
    return {
      actual: row.y,
      predicted,
      residual: row.y - predicted,
      uncertainty: Number.isFinite(prediction.uncertainty) ? prediction.uncertainty : null,
      standardDeviation: Number.isFinite(prediction.standardDeviation) ? prediction.standardDeviation : null,
      lowerBound: Number.isFinite(prediction.uncertainty) ? predicted - prediction.uncertainty : null,
      upperBound: Number.isFinite(prediction.uncertainty) ? predicted + prediction.uncertainty : null
    };
  });
  model.metrics = regressionMetrics(model.evaluation);
  const uncertainties = model.evaluation
    .map((point) => point.uncertainty)
    .filter((value) => Number.isFinite(value));
  if (uncertainties.length) {
    model.metrics.averageUncertainty = uncertainties.reduce((sum, value) => sum + value, 0) / uncertainties.length;
  }
  return model;
}

function formatMetric(value, digits = 4) {
  if (!Number.isFinite(value)) return "";
  return String(Math.round(value * 10 ** digits) / 10 ** digits);
}

function plotPoint(value, min, max, start, end) {
  if (max === min) return (start + end) / 2;
  return start + ((value - min) / (max - min)) * (end - start);
}

function renderPredictedChart(model, t) {
  const points = model.evaluation || [];
  if (!points.length) return "";
  const values = points.flatMap((point) => [point.actual, point.predicted]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min || 1) * 0.08;
  const low = min - pad;
  const high = max + pad;
  const circles = points.map((point) => {
    const x = plotPoint(point.actual, low, high, 58, 500);
    const y = plotPoint(point.predicted, low, high, 260, 28);
    return `<circle cx="${x}" cy="${y}" r="4" fill="#287c75"></circle>`;
  }).join("");
  const uncertaintyBars = points.map((point) => {
    if (!Number.isFinite(point.uncertainty)) return "";
    const x = plotPoint(point.actual, low, high, 58, 500);
    const yLow = plotPoint(point.predicted - point.uncertainty, low, high, 260, 28);
    const yHigh = plotPoint(point.predicted + point.uncertainty, low, high, 260, 28);
    return `<line class="chart-reference" x1="${x}" y1="${yLow}" x2="${x}" y2="${yHigh}"></line>`;
  }).join("");
  return `
    <div class="chart-panel">
      <h3>${escapeHtml(t("ml.predictedVsExperimental"))}</h3>
      <svg class="chart-svg" viewBox="0 0 540 310" role="img" aria-label="${escapeHtml(t("ml.predictedVsExperimental"))}">
        <line class="chart-axis" x1="58" y1="260" x2="500" y2="260"></line>
        <line class="chart-axis" x1="58" y1="260" x2="58" y2="28"></line>
        <line class="chart-reference" x1="58" y1="260" x2="500" y2="28"></line>
        ${uncertaintyBars}
        <g class="chart-points">${circles}</g>
        <text x="278" y="298" text-anchor="middle">${escapeHtml(t("ml.actual"))}</text>
        <text x="18" y="150" text-anchor="middle" transform="rotate(-90 18 150)">${escapeHtml(t("ml.predicted"))}</text>
      </svg>
    </div>
  `;
}

function renderResidualChart(model, t) {
  const points = model.evaluation || [];
  if (!points.length) return "";
  const xValues = points.map((point) => point.predicted);
  const residuals = points.map((point) => point.residual);
  const xMin = Math.min(...xValues);
  const xMax = Math.max(...xValues);
  const yAbs = Math.max(...residuals.map((value) => Math.abs(value))) || 1;
  const zeroY = plotPoint(0, -yAbs, yAbs, 260, 28);
  const circles = points.map((point) => {
    const x = plotPoint(point.predicted, xMin, xMax, 58, 500);
    const y = plotPoint(point.residual, -yAbs, yAbs, 260, 28);
    return `<circle cx="${x}" cy="${y}" r="4" fill="#287c75"></circle>`;
  }).join("");
  return `
    <div class="chart-panel">
      <h3>${escapeHtml(t("ml.residualPlot"))}</h3>
      <svg class="chart-svg" viewBox="0 0 540 310" role="img" aria-label="${escapeHtml(t("ml.residualPlot"))}">
        <line class="chart-axis" x1="58" y1="260" x2="500" y2="260"></line>
        <line class="chart-axis" x1="58" y1="260" x2="58" y2="28"></line>
        <line class="chart-reference" x1="58" y1="${zeroY}" x2="500" y2="${zeroY}"></line>
        <g class="chart-points">${circles}</g>
        <text x="278" y="298" text-anchor="middle">${escapeHtml(t("ml.predicted"))}</text>
        <text x="18" y="150" text-anchor="middle" transform="rotate(-90 18 150)">${escapeHtml(t("ml.residual"))}</text>
      </svg>
    </div>
  `;
}

function renderGprModelNotes(project, settings, t) {
  if (settings.model !== "gaussianProcessRegression") return "";
  const rowCount = regressionRows(project, settings.features, settings.target).length;
  const warnings = [];
  if (rowCount > 0 && rowCount < 20) warnings.push(t("ml.gprSmallDatasetWarning"));
  if (rowCount > 500) warnings.push(t("ml.gprLargeDatasetWarning"));

  return `
    <section class="panel stack">
      <p class="muted"><strong>${escapeHtml(t("ml.gprShortLabel"))}</strong> ${escapeHtml(t("ml.gprExplanation"))}</p>
      <p class="muted">${escapeHtml(t("ml.gprMaterialsNote"))}</p>
      ${warnings.map((warning) => `<div class="data-warning">${escapeHtml(warning)}</div>`).join("")}
    </section>
  `;
}

function renderGprAdvancedSettings(settings, t) {
  if (settings.model !== "gaussianProcessRegression") return "";
  return `
    <section class="panel span-2 stack">
      <div class="form-grid">
        <label>
          ${escapeHtml(t("ml.gprTrainingMode"))}
          <select name="gprMode">
            ${mlOptionTags(["optimized", "fast"], settings.gprMode, (value) => t(`ml.gprMode_${value}`))}
          </select>
        </label>
        <label>
          ${escapeHtml(t("ml.gprOptimizationIterations"))}
          <input name="gprOptimizationIterations" type="number" min="1" step="1" value="${escapeHtml(settings.gprOptimizationIterations)}">
        </label>
      </div>
      <label class="checkbox-row">
        <input type="checkbox" name="advanced" ${settings.advanced ? "checked" : ""}>
        <span>${escapeHtml(t("ml.advanced"))}</span>
      </label>
      <div class="form-grid">
        <label>
          ${escapeHtml(t("ml.gprLengthScale"))}
          <input name="gprLengthScale" type="number" step="any" min="0.000001" value="${escapeHtml(settings.gprLengthScale)}" ${settings.advanced ? "" : "readonly"}>
        </label>
        <label>
          ${escapeHtml(t("ml.gprSignalVariance"))}
          <input name="gprSignalVariance" type="number" step="any" min="0.000001" value="${escapeHtml(settings.gprSignalVariance)}" ${settings.advanced ? "" : "readonly"}>
        </label>
        <label>
          ${escapeHtml(t("ml.gprNoiseVariance"))}
          <input name="gprNoiseVariance" type="number" step="any" min="0" value="${escapeHtml(settings.gprNoiseVariance)}" ${settings.advanced ? "" : "readonly"}>
        </label>
        <label>
          ${escapeHtml(t("ml.gprJitter"))}
          <input name="gprJitter" type="number" step="any" min="0" value="${escapeHtml(settings.gprJitter)}" ${settings.advanced ? "" : "readonly"}>
        </label>
        <label>
          ${escapeHtml(t("ml.gprOptimizationSeed"))}
          <input name="gprOptimizationSeed" value="${escapeHtml(settings.gprOptimizationSeed)}" ${settings.advanced ? "" : "readonly"}>
        </label>
        <label class="checkbox-row">
          <input type="checkbox" name="gprStandardizeTarget" ${settings.gprStandardizeTarget ? "checked" : ""} ${settings.advanced ? "" : "disabled"}>
          <span>${escapeHtml(t("ml.gprStandardizeTarget"))}</span>
        </label>
      </div>
      <p class="muted">${escapeHtml(t("ml.gprIterationExplanation"))}</p>
    </section>
  `;
}

function renderGprCompletion(model, t) {
  if (model?.model !== "gaussianProcessRegression") return "";
  const optimization = model.optimization;
  return `
    <section class="panel stack">
      <h3>${escapeHtml(t("ml.gprTrainingCompleted"))}</h3>
      <p class="muted">${escapeHtml(t("ml.gprIterationExplanation"))}</p>
      ${optimization?.enabled ? `
        <dl class="summary-list">
          <dt>${escapeHtml(t("ml.gprOptimizationIterations"))}</dt>
          <dd>${escapeHtml(optimization.iterations)}</dd>
          <dt>${escapeHtml(t("ml.gprBestValidationRmse"))}</dt>
          <dd>${escapeHtml(formatMetric(optimization.bestValidationRmse, 6))}</dd>
          <dt>${escapeHtml(t("ml.gprLengthScale"))}</dt>
          <dd>${escapeHtml(formatMetric(optimization.bestParams.lengthScale, 6))}</dd>
          <dt>${escapeHtml(t("ml.gprSignalVariance"))}</dt>
          <dd>${escapeHtml(formatMetric(optimization.bestParams.signalVariance, 6))}</dd>
          <dt>${escapeHtml(t("ml.gprNoiseVariance"))}</dt>
          <dd>${escapeHtml(formatMetric(optimization.bestParams.noiseVariance, 10))}</dd>
        </dl>
      ` : `
        <p class="project-meta-line">${escapeHtml(t("ml.gprFastCompleted"))}</p>
      `}
    </section>
  `;
}

function renderMlResult(model, t) {
  if (!model) return `<div class="empty-state">${escapeHtml(t("ml.noModel"))}</div>`;
  return `
    <section class="panel stack">
      <h3>${escapeHtml(t("ml.metrics"))}</h3>
      <div class="metric-grid">
        <div><strong>${escapeHtml(t("ml.r2"))}</strong><span>${escapeHtml(formatMetric(model.metrics?.r2, 4))}</span></div>
        <div><strong>${escapeHtml(t("ml.mae"))}</strong><span>${escapeHtml(formatMetric(model.metrics?.mae, 5))}</span></div>
        <div><strong>${escapeHtml(t("ml.rmse"))}</strong><span>${escapeHtml(formatMetric(model.metrics?.rmse, 5))}</span></div>
        ${Number.isFinite(model.metrics?.averageUncertainty) ? `<div><strong>${escapeHtml(t("ml.averageUncertainty"))}</strong><span>${escapeHtml(formatMetric(model.metrics.averageUncertainty, 5))}</span></div>` : ""}
        <div><strong>${escapeHtml(t("ml.rowsUsed", { count: model.rowsUsed || 0 }))}</strong><span>${escapeHtml(new Date(model.trainedAt).toLocaleString())}</span></div>
      </div>
      <div class="chart-grid">
        ${renderPredictedChart(model, t)}
        ${renderResidualChart(model, t)}
      </div>
    </section>
    ${renderGprCompletion(model, t)}
  `;
}

function renderMlView(container, project, onChange = () => {}, notify = () => {}, t = (key) => key) {
  const settings = currentMlSettings(project);
  const featureColumns = project.columns.filter((column) => isMlNumericColumn(column) && column.role !== "target");
  const targetColumns = project.columns.filter(isMlNumericColumn);
  const latestModel = project.trainedModels?.[0];

  container.innerHTML = `
    <div class="view-header">
      <div>
        <h2>${escapeHtml(t("nav.ml"))}</h2>
        <p>${escapeHtml(latestModel ? t("ml.rowsUsed", { count: latestModel.rowsUsed || 0 }) : t("ml.noModel"))}</p>
      </div>
    </div>
    <section class="panel">
      <p class="muted">${escapeHtml(t("ml.explanation"))}</p>
    </section>
    ${renderGprModelNotes(project, settings, t)}
    <section class="panel">
      <form id="mlSettingsForm" class="form-grid" autocomplete="off">
        <label>
          ${escapeHtml(t("ml.task"))}
          <select name="task">${mlOptionTags(["regression"], settings.task, (value) => t(`ml.${value}`))}</select>
        </label>
        <label>
          ${escapeHtml(t("ml.model"))}
          <select name="model">${mlOptionTags(["gaussianProcessRegression", "linearRegression"], settings.model, (value) => t(`ml.${value}`))}</select>
        </label>
        <label>
          ${escapeHtml(t("ml.target"))}
          <select name="target">${mlOptionTags(targetColumns.map((column) => column.name), settings.target)}</select>
        </label>
        <label>
          ${escapeHtml(t("ml.trainTestSplit"))}
          <select name="trainTestSplit">${mlOptionTags(["0.7", "0.8", "0.9"], String(settings.trainTestSplit))}</select>
        </label>
        <fieldset class="span-2 checkbox-list">
          <legend>${escapeHtml(t("ml.features"))}</legend>
          ${renderFeatureCheckboxes(featureColumns, settings.features, t)}
        </fieldset>
        <label class="checkbox-row span-2">
          <input type="checkbox" name="standardize" ${settings.standardize ? "checked" : ""}>
          <span>${escapeHtml(t("ml.standardize"))}</span>
        </label>
        ${renderGprAdvancedSettings(settings, t)}
        <div class="form-actions span-2">
          <button class="button-primary" type="submit">${escapeHtml(t("ml.trainModel"))}</button>
        </div>
      </form>
      <div id="mlTrainingProgress" class="training-progress" aria-live="polite"></div>
    </section>
    ${renderMlResult(latestModel, t)}
  `;

  container.querySelector("select[name='model']")?.addEventListener("change", (event) => {
    project.mlSettings = {
      ...settings,
      model: event.target.value
    };
    onChange({ rerender: true });
  });

  container.querySelector("input[name='advanced']")?.addEventListener("change", (event) => {
    project.mlSettings = {
      ...settings,
      advanced: event.target.checked
    };
    onChange({ rerender: true });
  });

  container.querySelector("#mlSettingsForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const elements = form.elements;
    const progress = container.querySelector("#mlTrainingProgress");
    const nextSettings = {
      task: elements.namedItem("task").value,
      model: elements.namedItem("model").value,
      target: elements.namedItem("target").value,
      trainTestSplit: Number(elements.namedItem("trainTestSplit").value),
      standardize: elements.namedItem("standardize").checked,
      advanced: Boolean(elements.namedItem("advanced")?.checked),
      gprMode: elements.namedItem("gprMode")?.value || "optimized",
      gprOptimizationIterations: Number(elements.namedItem("gprOptimizationIterations")?.value || GPR_DEFAULTS.optimizationIterations),
      gprLengthScale: Number(elements.namedItem("gprLengthScale")?.value || GPR_DEFAULTS.lengthScale),
      gprSignalVariance: Number(elements.namedItem("gprSignalVariance")?.value || GPR_DEFAULTS.signalVariance),
      gprNoiseVariance: Number(elements.namedItem("gprNoiseVariance")?.value ?? GPR_DEFAULTS.noiseVariance),
      gprJitter: Number(elements.namedItem("gprJitter")?.value ?? GPR_DEFAULTS.jitter),
      gprOptimizationSeed: String(elements.namedItem("gprOptimizationSeed")?.value || "MatOptLab-GPR"),
      gprStandardizeTarget: elements.namedItem("gprStandardizeTarget") ? elements.namedItem("gprStandardizeTarget").checked : true,
      features: Array.from(form.querySelectorAll("input[name='features']:checked")).map((input) => input.value)
    };

    try {
      form.querySelector("button[type='submit']").disabled = true;
      if (progress && nextSettings.model === "gaussianProcessRegression" && nextSettings.gprMode !== "fast") {
        progress.innerHTML = `<div class="data-warning is-neutral">${escapeHtml(t("ml.gprTraining"))}</div>`;
      }
      const model = await trainRegressionModelWithProgress(project, nextSettings, (state) => {
        if (!progress) return;
        progress.innerHTML = `
          <div class="data-warning is-neutral">
            <strong>${escapeHtml(t("ml.gprTraining"))}</strong><br>
            ${escapeHtml(t("ml.gprIteration", { current: state.iteration, total: state.iterations }))}<br>
            ${escapeHtml(t("ml.gprCurrentBestRmse"))}: ${escapeHtml(formatMetric(state.bestRmse, 6))}<br>
            ${escapeHtml(t("ml.gprBestLengthScale"))}: ${escapeHtml(formatMetric(state.params.lengthScale, 6))}<br>
            ${escapeHtml(t("ml.gprBestSignalVariance"))}: ${escapeHtml(formatMetric(state.params.signalVariance, 6))}<br>
            ${escapeHtml(t("ml.gprBestNoiseVariance"))}: ${escapeHtml(formatMetric(state.params.noiseVariance, 10))}
          </div>
        `;
      });
      project.mlSettings = nextSettings;
      project.trainedModels = [model, ...(project.trainedModels || [])].slice(0, 5);
      project.recommendationSettings = {
        ...(project.recommendationSettings || {}),
        modelId: model.id,
        target: model.target,
        featureRanges: [],
        removedFeatures: []
      };
      project.recommendationResults = null;
      onChange({ rerender: true });
    } catch (error) {
      notify(error.code === "gprUnstable" ? t("ml.gprUnstable") : error.message || t("ml.notEnoughData"), "error");
    } finally {
      form.querySelector("button[type='submit']").disabled = false;
    }
  });
}

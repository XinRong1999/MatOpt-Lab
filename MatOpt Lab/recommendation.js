const RECOMMENDATION_CANDIDATE_LIMIT = 10000;
const RECOMMENDATION_SEARCH_LIMIT = 1000000;
const recommendationSortByProject = new Map();
const recommendationFilterByProject = new Map();
const recommendationSelectedByProject = new Map();

function recommendationColumnByName(project, name) {
  return project.columns.find((column) => column.name === name);
}

function isRecommendationNumericColumn(column) {
  return column && column.type === "number";
}

function recommendationModels(project) {
  return (project.trainedModels || []).filter(canPredictRegressionModel);
}

function recommendationModelLabel(model, t) {
  return `${model.target} - ${t(`ml.${model.model}`)} - ${formatDate(model.trainedAt, undefined)}`;
}

function recommendationOptionTags(values, selected, labelFor = (value) => value) {
  return values.map((value) => `
    <option value="${escapeHtml(value)}" ${String(value) === String(selected) ? "selected" : ""}>${escapeHtml(labelFor(value))}</option>
  `).join("");
}

function recommendationFeatureOptions(model, selectedFeature = "", usedFeatures = new Set()) {
  return model.features.map((feature) => {
    const disabled = usedFeatures.has(feature) && feature !== selectedFeature;
    return `
      <option value="${escapeHtml(feature)}" ${feature === selectedFeature ? "selected" : ""} ${disabled ? "disabled" : ""}>${escapeHtml(feature)}</option>
    `;
  }).join("");
}

function recommendationFeatureDefault(model, feature) {
  const index = model.features.indexOf(feature);
  const value = model.featureDefaults?.[index] ?? model.means?.[index] ?? 0;
  return Number.isFinite(Number(value)) ? Number(value) : 0;
}

function uniqueSortedNumbers(values) {
  return Array.from(new Set((values || []).map((value) => Number(value)).filter(Number.isFinite)))
    .sort((left, right) => left - right);
}

function roundRecommendationNumber(value, digits = 4) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;
  return Number(numeric.toFixed(digits));
}

function featureStatsFromProject(project, model, feature) {
  const column = recommendationColumnByName(project, feature);
  const values = column
    ? project.rows.map((row) => Number(row.cells?.[column.id])).filter(Number.isFinite)
    : [];
  const uniqueValues = uniqueSortedNumbers(values);
  const fallback = recommendationFeatureDefault(model, feature);
  return {
    min: uniqueValues.length ? uniqueValues[0] : fallback,
    max: uniqueValues.length ? uniqueValues[uniqueValues.length - 1] : fallback,
    mean: fallback,
    uniqueValues,
    uniqueCount: uniqueValues.length,
    integerLike: uniqueValues.every((value) => Math.abs(value - Math.round(value)) < 1e-9)
  };
}

function recommendationFeatureStats(project, model, feature) {
  const index = model.features.indexOf(feature);
  const stats = model.featureStats?.[index];
  if (stats && Number.isFinite(Number(stats.min)) && Number.isFinite(Number(stats.max))) {
    const uniqueValues = uniqueSortedNumbers(stats.uniqueValues);
    return {
      min: Number(stats.min),
      max: Number(stats.max),
      mean: Number.isFinite(Number(stats.mean)) ? Number(stats.mean) : recommendationFeatureDefault(model, feature),
      uniqueValues,
      uniqueCount: Number(stats.uniqueCount || uniqueValues.length),
      integerLike: Boolean(stats.integerLike)
    };
  }
  return featureStatsFromProject(project, model, feature);
}

function estimateFeatureStep(stats) {
  const min = Number(stats.min);
  const max = Number(stats.max);
  const range = max - min;
  if (!Number.isFinite(range) || range <= 0) return 1;
  const step = stats.integerLike ? Math.max(1, Math.round(range / 20)) : range / 20;
  const rounded = roundRecommendationNumber(step || 1);
  return rounded > 0 ? rounded : step;
}

function defaultFeatureRange(project, model, feature) {
  const stats = recommendationFeatureStats(project, model, feature);
  const min = roundRecommendationNumber(stats.min);
  const max = roundRecommendationNumber(stats.max);
  const value = roundRecommendationNumber(recommendationFeatureDefault(model, feature));
  const range = max - min;
  const mode = range <= 0
    ? "fixed"
    : stats.uniqueValues.length > 0 && stats.uniqueValues.length <= 10 ? "observed" : "range";
  return {
    id: createId("feature_range"),
    feature,
    mode,
    value,
    min,
    max,
    step: estimateFeatureStep(stats),
    observedValues: uniqueSortedNumbers(stats.uniqueValues).map((item) => roundRecommendationNumber(item))
  };
}

function normalizeFeatureRange(raw, project, model) {
  const feature = model.features.includes(raw?.feature) ? raw.feature : "";
  const defaults = feature ? defaultFeatureRange(project, model, feature) : {};
  const mode = raw?.mode === "observed" ? "observed" : raw?.mode === "fixed" ? "fixed" : "range";
  return {
    id: raw?.id || createId("feature_range"),
    feature,
    mode,
    value: Number(raw?.value ?? defaults.value ?? 0),
    min: Number(raw?.min ?? defaults.min ?? 0),
    max: Number(raw?.max ?? defaults.max ?? 1),
    step: Number(raw?.step ?? defaults.step ?? 0.1),
    observedValues: uniqueSortedNumbers(defaults.observedValues)
  };
}

function currentRecommendationSettings(project, model) {
  const saved = project.recommendationSettings || {};
  const savedMatchesModel = !saved.modelId || saved.modelId === model.id;
  const topN = Number(saved.topN || 100);
  const rawRanges = savedMatchesModel && Array.isArray(saved.featureRanges) ? saved.featureRanges : [];
  const removedFeatures = new Set(savedMatchesModel && Array.isArray(saved.removedFeatures)
    ? saved.removedFeatures.filter((feature) => model.features.includes(feature))
    : []);
  const seen = new Set();
  const featureRanges = rawRanges
    .map((range) => normalizeFeatureRange(range, project, model))
    .filter((range) => {
      if (!range.feature || seen.has(range.feature)) return false;
      seen.add(range.feature);
      return true;
    });
  for (const feature of model.features) {
    if (!seen.has(feature) && !removedFeatures.has(feature)) {
      featureRanges.push(defaultFeatureRange(project, model, feature));
      seen.add(feature);
    }
  }
  const selectedConstraintColumns = Array.isArray(saved.constraint?.columns)
    ? saved.constraint.columns.filter((name) => model.features.includes(name))
    : [];
  const maxCandidates = Math.max(1, Math.floor(Number(saved.maxCandidates || RECOMMENDATION_CANDIDATE_LIMIT)));
  let generationMethod = saved.generationMethod === "random" ? "random" : "grid";
  const draftSettings = { featureRanges, constraint: { enabled: false, columns: [] } };
  let autoSwitchedToRandom = false;
  try {
    if (generationMethod === "grid" && estimateCandidateCount(model, draftSettings, (key) => key) > maxCandidates) {
      generationMethod = "random";
      autoSwitchedToRandom = true;
    }
  } catch {
    generationMethod = "random";
    autoSwitchedToRandom = true;
  }

  return {
    modelId: model.id,
    target: model.target,
    direction: saved.direction || "highToLow",
    topN: Number.isFinite(topN) && topN > 0 ? Math.floor(topN) : 100,
    topNMode: ["10", "50", "100"].includes(String(topN)) ? String(topN) : "custom",
    generationMethod,
    autoSwitchedToRandom,
    sampleCount: Math.max(1, Math.floor(Number(saved.sampleCount || 1000))),
    randomSeed: String(saved.randomSeed || "MatOptLab"),
    maxCandidates,
    numericPrecision: ["2", "4", "6", "scientific"].includes(String(saved.numericPrecision)) ? String(saved.numericPrecision) : "4",
    recommendationMode: saved.recommendationMode || "best",
    beta: Number(saved.beta ?? 1),
    advanced: Boolean(saved.advanced),
    featureRanges,
    removedFeatures: Array.from(removedFeatures),
    constraint: {
      enabled: Boolean(saved.constraint?.enabled),
      columns: selectedConstraintColumns,
      targetSum: Number(saved.constraint?.targetSum ?? 100),
      tolerance: Number(saved.constraint?.tolerance ?? 0.01)
    }
  };
}

function decimalsForStep(value) {
  const text = String(value);
  if (!text.includes(".")) return 0;
  return text.split(".")[1].replace(/0+$/, "").length;
}

function roundForStep(value, step = 1) {
  const digits = Math.min(12, Math.max(decimalsForStep(value), decimalsForStep(step)));
  return Number(Number(value).toFixed(digits));
}

function countValuesForRange(setting, t) {
  if (setting.mode === "fixed") return 1;
  if (setting.mode === "observed") {
    const values = uniqueSortedNumbers(setting.observedValues);
    return values.length || 1;
  }
  const min = Number(setting.min);
  const max = Number(setting.max);
  const step = Number(setting.step);
  if (![min, max, step].every(Number.isFinite) || step <= 0 || max < min) {
    throw new Error(t("recommendation.noFeatureSettings"));
  }
  return Math.floor((max - min) / step + 1e-9) + 1;
}

function numericValuesForRange(setting, t) {
  if (setting.mode === "fixed") {
    const fixed = Number(setting.value);
    if (!Number.isFinite(fixed)) throw new Error(t("recommendation.noFeatureSettings"));
    return [fixed];
  }

  if (setting.mode === "observed") {
    const values = uniqueSortedNumbers(setting.observedValues);
    if (!values.length) {
      const fixed = Number(setting.value);
      if (!Number.isFinite(fixed)) throw new Error(t("recommendation.noFeatureSettings"));
      return [fixed];
    }
    return values;
  }

  const min = Number(setting.min);
  const max = Number(setting.max);
  const step = Number(setting.step);
  if (![min, max, step].every(Number.isFinite) || step <= 0 || max < min) {
    throw new Error(t("recommendation.noFeatureSettings"));
  }

  const values = [];
  const steps = Math.floor((max - min) / step + 1e-9);
  for (let index = 0; index <= steps; index += 1) {
    values.push(roundForStep(min + step * index, step));
  }
  return values;
}

function explicitFeatureMap(settings) {
  return new Map(settings.featureRanges.filter((range) => range.feature).map((range) => [range.feature, range]));
}

function resolvedFeatureSettings(model, settings) {
  const explicit = explicitFeatureMap(settings);
  return model.features.map((feature) => {
    const range = explicit.get(feature);
    if (range) return range;
    const value = recommendationFeatureDefault(model, feature);
    return {
      id: `default_${feature}`,
      feature,
      mode: "fixed",
      value,
      min: value,
      max: value,
      step: 1,
      isDefault: true
    };
  });
}

function defaultFixedFeatures(model, settings) {
  const explicit = explicitFeatureMap(settings);
  return model.features
    .filter((feature) => !explicit.has(feature))
    .map((feature) => ({ feature, value: recommendationFeatureDefault(model, feature) }));
}

function estimateGridCandidateCount(model, settings, t) {
  return resolvedFeatureSettings(model, settings)
    .reduce((product, setting) => product * countValuesForRange(setting, t), 1);
}

function estimateCandidateCount(model, settings, t) {
  return estimateGridCandidateCount(model, settings, t);
}

function candidateSatisfiesConstraint(candidate, constraint) {
  if (!constraint.enabled || !constraint.columns.length) return true;
  const values = constraint.columns.map((name) => Number(candidate[name]));
  if (values.some((value) => !Number.isFinite(value))) return false;
  const sum = values.reduce((total, value) => total + value, 0);
  return Math.abs(sum - Number(constraint.targetSum)) <= Number(constraint.tolerance);
}

function boundsForFeatureSetting(setting, t) {
  const values = numericValuesForRange(setting, t);
  return {
    min: Math.min(...values),
    max: Math.max(...values)
  };
}

function compositionConstraintSummary(model, settings, t) {
  const constraint = settings.constraint || {};
  if (!constraint.enabled || !constraint.columns?.length) return null;
  const settingsByFeature = new Map(resolvedFeatureSettings(model, settings).map((setting) => [setting.feature, setting]));
  const bounds = constraint.columns
    .map((feature) => {
      const setting = settingsByFeature.get(feature);
      if (!setting) return null;
      return boundsForFeatureSetting(setting, t);
    })
    .filter(Boolean);
  const minPossible = bounds.reduce((sum, item) => sum + item.min, 0);
  const maxPossible = bounds.reduce((sum, item) => sum + item.max, 0);
  const targetSum = Number(constraint.targetSum);
  const tolerance = Number(constraint.tolerance);
  return {
    columns: constraint.columns,
    targetSum,
    tolerance,
    minPossible,
    maxPossible,
    outsideRange: Number.isFinite(targetSum) && Number.isFinite(tolerance)
      ? targetSum < minPossible - tolerance || targetSum > maxPossible + tolerance
      : false
  };
}

function formatConstraintSummary(summary, t, precision = "4") {
  if (!summary) return "";
  return [
    `${t("recommendation.compositionColumns")}: ${summary.columns.join(", ")}`,
    `${t("recommendation.targetSum")}: ${formatFeatureValue(summary.targetSum, precision)}`,
    `${t("recommendation.tolerance")}: ${formatFeatureValue(summary.tolerance, precision)}`,
    `${t("recommendation.possibleSumRange")}: ${formatFeatureValue(summary.minPossible, precision)} ${t("recommendation.to")} ${formatFeatureValue(summary.maxPossible, precision)}`
  ].join("\n");
}

function compositionConstraintError(model, settings, t) {
  const summary = compositionConstraintSummary(model, settings, t);
  if (!summary) return t("recommendation.noCandidates");
  return `${t("recommendation.constraintNoCandidates")}\n${formatConstraintSummary(summary, t, settings.numericPrecision)}`;
}

function generateGridCandidates(project, model, settings, t) {
  const entries = resolvedFeatureSettings(model, settings).map((setting) => ({
    feature: setting.feature,
    values: numericValuesForRange(setting, t)
  }));
  const estimatedCount = entries.reduce((product, entry) => product * entry.values.length, 1);
  if (estimatedCount > settings.maxCandidates || estimatedCount > RECOMMENDATION_SEARCH_LIMIT) {
    throw new Error(t("recommendation.tooManyCandidatesDetailed"));
  }

  const candidates = [];
  const visit = (index, candidate) => {
    if (candidates.length > settings.maxCandidates) throw new Error(t("recommendation.tooManyCandidatesDetailed"));
    if (index >= entries.length) {
      if (candidateSatisfiesConstraint(candidate, settings.constraint)) candidates.push(candidate);
      return;
    }
    const entry = entries[index];
    for (const value of entry.values) {
      visit(index + 1, { ...candidate, [entry.feature]: value });
    }
  };

  visit(0, {});
  return candidates;
}

function seededRecommendationRandom(seedText) {
  let seed = Array.from(String(seedText || "recommendation")).reduce((sum, char) => sum + char.charCodeAt(0), 246813579);
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function randomValueForSetting(setting, random) {
  if (setting.mode === "fixed") return Number(setting.value);
  if (setting.mode === "observed") {
    const values = uniqueSortedNumbers(setting.observedValues);
    if (!values.length) return Number(setting.value);
    return values[Math.min(values.length - 1, Math.floor(random() * values.length))];
  }
  const min = Number(setting.min);
  const max = Number(setting.max);
  const raw = min + random() * (max - min);
  return roundForStep(raw, setting.step || 0.0001);
}

function generateRandomCandidates(project, model, settings, t) {
  const entries = resolvedFeatureSettings(model, settings);
  const targetCount = Math.min(settings.sampleCount, settings.maxCandidates, estimateCandidateCount(model, settings, t));
  const random = seededRecommendationRandom(`${project.projectId}:${settings.randomSeed}`);
  const candidates = [];
  const seen = new Set();
  let attempts = 0;

  while (candidates.length < targetCount && attempts < targetCount * 50) {
    attempts += 1;
    const candidate = Object.fromEntries(entries.map((setting) => [setting.feature, randomValueForSetting(setting, random)]));
    if (!candidateSatisfiesConstraint(candidate, settings.constraint)) continue;
    const key = JSON.stringify(candidate);
    if (seen.has(key)) continue;
    seen.add(key);
    candidates.push(candidate);
  }

  return candidates;
}

function generateCandidateConditions(project, model, settings, t) {
  if (!model.features.length) throw new Error(t("recommendation.noFeatureSettings"));
  const candidates = settings.generationMethod === "random"
    ? generateRandomCandidates(project, model, settings, t)
    : generateGridCandidates(project, model, settings, t);
  return candidates;
}

function recommendationScore(predicted, uncertainty, settings) {
  const hasUncertainty = Number.isFinite(uncertainty);
  if (settings.recommendationMode === "lowUncertainty") return hasUncertainty ? uncertainty : predicted;
  if (settings.recommendationMode === "exploration") return hasUncertainty ? uncertainty : predicted;
  if (settings.recommendationMode === "balanced" && hasUncertainty) {
    const beta = Number.isFinite(Number(settings.beta)) ? Number(settings.beta) : 1;
    return settings.direction === "lowToHigh" ? predicted - beta * uncertainty : predicted + beta * uncertainty;
  }
  return predicted;
}

function compareRankedRecommendationRows(left, right, settings) {
  const leftUncertainty = Number.isFinite(left.uncertainty) ? left.uncertainty : Infinity;
  const rightUncertainty = Number.isFinite(right.uncertainty) ? right.uncertainty : Infinity;
  if (settings.recommendationMode === "lowUncertainty") return leftUncertainty - rightUncertainty;
  if (settings.recommendationMode === "exploration") return rightUncertainty - leftUncertainty;
  return settings.direction === "lowToHigh" ? left.score - right.score : right.score - left.score;
}

function generateRecommendations(project, model, settings, t) {
  const estimatedCount = estimateCandidateCount(model, settings, t);
  const effectiveSettings = settings.generationMethod === "grid" && estimatedCount > settings.maxCandidates
    ? { ...settings, generationMethod: "random", autoSwitchedToRandom: true }
    : settings;
  const candidates = generateCandidateConditions(project, model, effectiveSettings, t);
  if (!candidates.length) {
    throw new Error(effectiveSettings.constraint?.enabled
      ? compositionConstraintError(model, effectiveSettings, t)
      : t("recommendation.noCandidates"));
  }
  const rows = candidates.map((candidate) => {
    const values = model.features.map((feature) => Number(candidate[feature]));
    if (values.some((value) => !Number.isFinite(value))) throw new Error(t("recommendation.unsupportedModel"));
    const prediction = predictRegressionModel(model, values);
    const uncertainty = Number.isFinite(prediction.uncertainty) ? prediction.uncertainty : null;
    const predicted = Number(prediction.predicted);
    const score = recommendationScore(predicted, uncertainty, effectiveSettings);
    return {
      id: createId("recommendation"),
      features: candidate,
      predicted,
      uncertainty,
      lowerBound: Number.isFinite(uncertainty) ? predicted - uncertainty : null,
      upperBound: Number.isFinite(uncertainty) ? predicted + uncertainty : null,
      score
    };
  });

  rows.sort((left, right) => compareRankedRecommendationRows(left, right, effectiveSettings));
  const topRows = rows.slice(0, settings.topN).map((row, index) => ({ ...row, rank: index + 1 }));
  const defaultNames = defaultFixedFeatures(model, settings).map((item) => item.feature);

  return {
    id: createId("recommendation_result"),
    generatedAt: nowIso(),
    modelId: model.id,
    modelType: model.model,
    target: model.target,
    direction: effectiveSettings.direction,
    recommendationMode: effectiveSettings.recommendationMode,
    beta: effectiveSettings.beta,
    candidateCount: candidates.length,
    validCandidateCount: candidates.length,
    estimatedCandidateCount: estimatedCount,
    generationMethod: effectiveSettings.generationMethod,
    autoSwitchedToRandom: Boolean(effectiveSettings.autoSwitchedToRandom),
    featureNames: [...model.features],
    controlledFeatureNames: effectiveSettings.featureRanges.map((range) => range.feature).filter(Boolean),
    defaultFeatureNames: defaultNames,
    numericPrecision: effectiveSettings.numericPrecision,
    hasUncertainty: topRows.some((row) => Number.isFinite(row.uncertainty)),
    rows: topRows
  };
}

function formatFeatureValue(value, precision = "4") {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return String(value ?? "");
  if (precision === "scientific") return numeric.toExponential(6);
  return numeric.toFixed(Number(precision || 4));
}

function formatPredictedValue(value, precision = "4") {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "";
  if (precision === "scientific") return numeric.toExponential(6);
  const abs = Math.abs(numeric);
  if ((abs > 0 && abs < 0.001) || abs >= 1000000) return numeric.toPrecision(6);
  return numeric.toFixed(6);
}

function renderFeatureRangeRow(model, range, index, settings, t) {
  const used = new Set(settings.featureRanges.map((item) => item.feature).filter(Boolean));
  return `
    <tr data-feature-range-row data-feature-range-id="${escapeHtml(range.id)}">
      <td>
        <select name="rangeFeature_${index}" data-range-field="feature">
          <option value=""></option>
          ${recommendationFeatureOptions(model, range.feature, used)}
        </select>
      </td>
      <td>
        <select name="rangeMode_${index}" data-range-field="mode">
          ${recommendationOptionTags(["range", "fixed", "observed"], range.mode, (value) => t(`recommendation.${value}`))}
        </select>
      </td>
      <td><input name="rangeValue_${index}" data-range-field="value" type="number" step="any" value="${escapeHtml(range.value)}"></td>
      <td><input name="rangeMin_${index}" data-range-field="min" type="number" step="any" value="${escapeHtml(range.min)}"></td>
      <td><input name="rangeMax_${index}" data-range-field="max" type="number" step="any" value="${escapeHtml(range.max)}"></td>
      <td><input name="rangeStep_${index}" data-range-field="step" type="number" step="any" value="${escapeHtml(range.step)}"></td>
      <td><button type="button" class="button-danger" data-remove-feature-range="${escapeHtml(range.id)}">${escapeHtml(t("project.delete"))}</button></td>
    </tr>
  `;
}

function renderFeatureRangeControls(model, settings, t) {
  return `
    <section class="panel stack">
      <div class="toolbar">
        <div>
          <h3>${escapeHtml(t("recommendation.features"))}</h3>
          <p class="project-meta-line">${escapeHtml(t("recommendation.featureRangeHelp"))}</p>
        </div>
        <button type="button" class="button-primary" id="addFeatureRange">${escapeHtml(t("recommendation.addFeatureRange"))}</button>
      </div>
      ${settings.featureRanges.length ? `
        <div class="table-wrap">
          <table class="recommendation-settings-table">
            <thead>
              <tr>
                <th>${escapeHtml(t("recommendation.feature"))}</th>
                <th>${escapeHtml(t("recommendation.mode"))}</th>
                <th>${escapeHtml(t("recommendation.fixedValue"))}</th>
                <th>${escapeHtml(t("recommendation.min"))}</th>
                <th>${escapeHtml(t("recommendation.max"))}</th>
                <th>${escapeHtml(t("recommendation.step"))}</th>
                <th>${escapeHtml(t("columnsPage.actions"))}</th>
              </tr>
            </thead>
            <tbody>${settings.featureRanges.map((range, index) => renderFeatureRangeRow(model, range, index, settings, t)).join("")}</tbody>
          </table>
        </div>
      ` : `<div class="empty-state">${escapeHtml(t("recommendation.noFeatureRanges"))}</div>`}
      ${renderDefaultFixedFeatures(model, settings, t)}
    </section>
  `;
}

function renderDefaultFixedFeatures(model, settings, t) {
  const defaults = defaultFixedFeatures(model, settings);
  if (!defaults.length) return "";
  return `
    <section class="default-feature-panel">
      <h4>${escapeHtml(t("recommendation.defaultFixedFeatures"))}</h4>
      <div class="default-feature-grid">
        ${defaults.map((item) => `
          <span><strong>${escapeHtml(item.feature)}</strong> = ${escapeHtml(formatFeatureValue(item.value, settings.numericPrecision))}</span>
        `).join("")}
      </div>
    </section>
  `;
}

function renderCompositionConstraint(model, settings, t) {
  const selected = new Set(settings.constraint.columns || []);
  const summary = compositionConstraintSummary(model, settings, t);
  return `
    <section class="panel stack">
      <label class="checkbox-row">
        <input type="checkbox" name="constraintEnabled" ${settings.constraint.enabled ? "checked" : ""}>
        <span>${escapeHtml(t("recommendation.enableConstraint"))}</span>
      </label>
      <div class="form-grid">
        <label>
          ${escapeHtml(t("recommendation.compositionColumns"))}
          <select name="constraintColumns" multiple size="${Math.min(5, Math.max(3, model.features.length))}">
            ${model.features.map((feature) => `
              <option value="${escapeHtml(feature)}" ${selected.has(feature) ? "selected" : ""}>${escapeHtml(feature)}</option>
            `).join("")}
          </select>
        </label>
        <label>
          ${escapeHtml(t("recommendation.targetSum"))}
          <input name="constraintTargetSum" type="number" step="any" value="${escapeHtml(settings.constraint.targetSum)}">
        </label>
        <label>
          ${escapeHtml(t("recommendation.tolerance"))}
          <input name="constraintTolerance" type="number" step="any" min="0" value="${escapeHtml(settings.constraint.tolerance)}">
        </label>
      </div>
      ${summary ? `
        <div class="data-warning ${summary.outsideRange ? "" : "is-neutral"}">
          ${escapeHtml(formatConstraintSummary(summary, t, settings.numericPrecision)).replaceAll("\n", "<br>")}
          ${summary.outsideRange ? `<br>${escapeHtml(t("recommendation.constraintOutOfRange"))}` : ""}
        </div>
      ` : ""}
    </section>
  `;
}

function renderRecommendationNotice(lines, isWarning = false) {
  return `
    <div class="data-warning ${isWarning ? "" : "is-neutral"}">
      ${lines.flatMap((line) => String(line).split("\n")).map((line) => `<div>${escapeHtml(line)}</div>`).join("")}
    </div>
  `;
}

function renderRecommendationForm(project, models, model, settings, t) {
  const modelOptions = models.map((item) => `
    <option value="${escapeHtml(item.id)}" ${item.id === model.id ? "selected" : ""}>${escapeHtml(recommendationModelLabel(item, t))}</option>
  `).join("");
  const topNMode = settings.topNMode || (["10", "50", "100"].includes(String(settings.topN)) ? String(settings.topN) : "custom");
  const estimateLines = [];
  let estimateWarning = false;
  try {
    const estimate = estimateCandidateCount(model, settings, t);
    estimateLines.push(t("recommendation.estimatedBeforeConstraints", { count: estimate }));
    if (settings.autoSwitchedToRandom || (settings.generationMethod === "random" && estimate > settings.maxCandidates)) {
      estimateLines.push(t("recommendation.fullGridTooLargeRandom"));
      estimateWarning = true;
    }
    const constraintSummary = compositionConstraintSummary(model, settings, t);
    if (constraintSummary?.outsideRange) {
      estimateLines.push(t("recommendation.constraintOutOfRange"));
      estimateWarning = true;
    }
  } catch {
    estimateLines.push(t("recommendation.estimatedBeforeConstraints", { count: 0 }));
  }

  return `
    <form id="recommendationForm" class="stack" autocomplete="off">
      <section class="panel stack">
        <p class="muted">${escapeHtml(t("recommendation.modelBasedNotice"))}</p>
        <div class="form-grid">
          <label>
            ${escapeHtml(t("recommendation.target"))}
            <select name="modelId" id="recommendationModelSelect">${modelOptions}</select>
          </label>
          <label>
            ${escapeHtml(t("recommendation.rankingDirection"))}
            <select name="direction">${recommendationOptionTags(["highToLow", "lowToHigh"], settings.direction, (value) => t(`recommendation.${value}`))}</select>
          </label>
          <label>
            ${escapeHtml(t("recommendation.topN"))}
            <select name="topNMode">${recommendationOptionTags(["10", "50", "100", "custom"], topNMode, (value) => value === "custom" ? t("recommendation.custom") : `Top ${value}`)}</select>
          </label>
          <label>
            ${escapeHtml(t("recommendation.customTopN"))}
            <input name="topNCustom" type="number" min="1" step="1" value="${escapeHtml(settings.topN)}">
          </label>
        </div>
      </section>

      ${renderFeatureRangeControls(model, settings, t)}

      <section class="panel stack">
        <h3>${escapeHtml(t("recommendation.candidateGeneration"))}</h3>
        <div class="form-grid">
          <label>
            ${escapeHtml(t("recommendation.generationMethod"))}
            <select name="generationMethod">${recommendationOptionTags(["grid", "random"], settings.generationMethod, (value) => t(`recommendation.${value}`))}</select>
          </label>
          <label>
            ${escapeHtml(t("recommendation.sampleCount"))}
            <input name="sampleCount" type="number" min="1" step="1" value="${escapeHtml(settings.sampleCount)}">
          </label>
          <label>
            ${escapeHtml(t("recommendation.randomSeed"))}
            <input name="randomSeed" value="${escapeHtml(settings.randomSeed)}">
          </label>
          <label>
            ${escapeHtml(t("recommendation.maxCandidates"))}
            <input name="maxCandidates" type="number" min="1" step="1" value="${escapeHtml(settings.maxCandidates)}">
          </label>
          <label>
            ${escapeHtml(t("recommendation.numericPrecision"))}
            <select name="numericPrecision">
              ${recommendationOptionTags(["2", "4", "6", "scientific"], settings.numericPrecision, (value) => t(`recommendation.precision_${value}`))}
            </select>
          </label>
        </div>
        ${renderRecommendationNotice(estimateLines, estimateWarning)}
      </section>

      ${renderCompositionConstraint(model, settings, t)}

      <section class="panel stack">
        <label class="checkbox-row">
          <input type="checkbox" name="advanced" ${settings.advanced ? "checked" : ""}>
          <span>${escapeHtml(t("recommendation.advanced"))}</span>
        </label>
        <div class="form-grid">
          <label>
            ${escapeHtml(t("recommendation.recommendationMode"))}
            <select name="recommendationMode">${recommendationOptionTags(["best", "lowUncertainty", "exploration", "balanced"], settings.recommendationMode, (value) => t(`recommendation.${value}`))}</select>
          </label>
          <label>
            ${escapeHtml(t("recommendation.beta"))}
            <input name="beta" type="number" step="any" value="${escapeHtml(settings.beta)}">
          </label>
        </div>
      </section>

      <div class="form-actions">
        <button type="submit" class="button-primary">${escapeHtml(t("recommendation.generate"))}</button>
      </div>
    </form>
  `;
}

function readRecommendationSettingsFromForm(form, project, model) {
  const formData = new FormData(form);
  const topNMode = String(formData.get("topNMode") || "100");
  const topN = topNMode === "custom" ? Number(formData.get("topNCustom")) : Number(topNMode);
  const featureRanges = Array.from(form.querySelectorAll("[data-feature-range-id]")).map((row, index) => {
    const feature = String(formData.get(`rangeFeature_${index}`) || "");
    const defaults = model.features.includes(feature) ? defaultFeatureRange(project, model, feature) : {};
    return {
      id: row.dataset.featureRangeId || createId("feature_range"),
      feature,
      mode: ["range", "fixed", "observed"].includes(String(formData.get(`rangeMode_${index}`)))
        ? String(formData.get(`rangeMode_${index}`))
        : "range",
      value: Number(formData.get(`rangeValue_${index}`)),
      min: Number(formData.get(`rangeMin_${index}`)),
      max: Number(formData.get(`rangeMax_${index}`)),
      step: Number(formData.get(`rangeStep_${index}`)),
      observedValues: uniqueSortedNumbers(defaults.observedValues)
    };
  }).filter((range) => model.features.includes(range.feature));
  const activeFeatures = new Set(featureRanges.map((range) => range.feature));

  return {
    modelId: model.id,
    target: model.target,
    direction: formData.get("direction") === "lowToHigh" ? "lowToHigh" : "highToLow",
    topN: Number.isFinite(topN) && topN > 0 ? Math.floor(topN) : 100,
    topNMode,
    generationMethod: formData.get("generationMethod") === "random" ? "random" : "grid",
    sampleCount: Math.max(1, Math.floor(Number(formData.get("sampleCount")) || 1000)),
    randomSeed: String(formData.get("randomSeed") || "MatOptLab"),
    maxCandidates: Math.max(1, Math.floor(Number(formData.get("maxCandidates")) || RECOMMENDATION_CANDIDATE_LIMIT)),
    numericPrecision: String(formData.get("numericPrecision") || "4"),
    recommendationMode: String(formData.get("recommendationMode") || "best"),
    beta: Number(formData.get("beta") || 1),
    advanced: Boolean(formData.get("advanced")),
    featureRanges,
    removedFeatures: model.features.filter((feature) => !activeFeatures.has(feature)),
    constraint: {
      enabled: Boolean(formData.get("constraintEnabled")),
      columns: Array.from(form.elements.namedItem("constraintColumns")?.selectedOptions || []).map((option) => option.value),
      targetSum: Number(formData.get("constraintTargetSum") || 100),
      tolerance: Math.max(0, Number(formData.get("constraintTolerance") || 0.01))
    }
  };
}

function recommendationResultToCsv(result) {
  const headers = [
    "Rank",
    ...result.featureNames,
    `Predicted ${result.target}`,
    ...(result.hasUncertainty ? ["Uncertainty", "Lower bound", "Upper bound"] : []),
    "Score"
  ];
  const lines = [headers.map(csvEscape).join(",")];
  for (const row of result.rows) {
    const values = [
      row.rank,
      ...result.featureNames.map((feature) => row.features[feature]),
      row.predicted,
      ...(result.hasUncertainty ? [row.uncertainty ?? "", row.lowerBound ?? "", row.upperBound ?? ""] : []),
      row.score
    ];
    lines.push(values.map(csvEscape).join(","));
  }
  return lines.join("\n");
}

function exportRecommendationCsv(project, result) {
  downloadTextFile(
    `${sanitizeFileName(project.projectName)}_${sanitizeFileName(result.target)}_recommendations.csv`,
    recommendationResultToCsv(result),
    "text/csv"
  );
}

function saveRecommendationTable(project, result) {
  const savedTable = {
    id: createId("recommendation_table"),
    createdAt: nowIso(),
    target: result.target,
    modelType: result.modelType,
    rows: clone(result.rows)
  };
  project.recommendationTables = [savedTable, ...(project.recommendationTables || [])].slice(0, 10);
}

function recommendationVisibleRows(project, result) {
  const filter = (recommendationFilterByProject.get(project.projectId) || "").toLowerCase();
  const sort = recommendationSortByProject.get(project.projectId) || { field: "rank", direction: "asc" };
  const rows = result.rows.filter((row) => {
    if (!filter) return true;
    const haystack = [
      row.rank,
      ...result.featureNames.map((feature) => row.features[feature]),
      row.predicted,
      row.uncertainty,
      row.score
    ].join(" ").toLowerCase();
    return haystack.includes(filter);
  });

  const valueFor = (row, field) => {
    if (field === "rank") return row.rank;
    if (field === "predicted") return row.predicted;
    if (field === "uncertainty") return row.uncertainty ?? "";
    if (field === "score") return row.score ?? "";
    if (field === "lowerBound") return row.lowerBound ?? "";
    if (field === "upperBound") return row.upperBound ?? "";
    return row.features[field] ?? "";
  };

  return rows.sort((left, right) => {
    const leftValue = valueFor(left, sort.field);
    const rightValue = valueFor(right, sort.field);
    const comparison = compareValues(leftValue, rightValue, typeof leftValue === "number" ? "number" : "text");
    return sort.direction === "asc" ? comparison : -comparison;
  });
}

function selectedRecommendationRow(project, result) {
  const selectedId = recommendationSelectedByProject.get(project.projectId);
  return result.rows.find((row) => row.id === selectedId) || result.rows[0] || null;
}

function recommendationSortHeader(field, label) {
  return `<th><button class="sort-button" type="button" data-recommendation-sort="${escapeHtml(field)}">${escapeHtml(label)}</button></th>`;
}

function renderRecommendationTable(project, result, t) {
  const rows = recommendationVisibleRows(project, result);
  const selected = selectedRecommendationRow(project, result);
  const precision = result.numericPrecision || "4";
  return `
    <div class="table-wrap">
      <table class="recommendation-results-table">
        <thead>
          <tr>
            <th>${escapeHtml(t("recommendation.selectCandidate"))}</th>
            ${recommendationSortHeader("rank", t("recommendation.rank"))}
            ${result.featureNames.map((feature) => recommendationSortHeader(feature, result.defaultFeatureNames?.includes(feature) ? `${feature} (${t("recommendation.defaultFixed")})` : feature)).join("")}
            ${recommendationSortHeader("predicted", t("recommendation.predictedTarget", { target: result.target }))}
            ${result.hasUncertainty ? recommendationSortHeader("uncertainty", t("recommendation.uncertainty")) : ""}
            ${recommendationSortHeader("score", t("recommendation.score"))}
          </tr>
        </thead>
        <tbody>
          ${rows.map((row) => `
            <tr>
              <td><input class="row-select recommendation-row-radio" type="radio" name="recommendationRow" value="${escapeHtml(row.id)}" ${selected?.id === row.id ? "checked" : ""}></td>
              <td class="row-number">${escapeHtml(row.rank)}</td>
              ${result.featureNames.map((feature) => `<td>${escapeHtml(formatFeatureValue(row.features[feature], precision))}</td>`).join("")}
              <td>${escapeHtml(formatPredictedValue(row.predicted, precision))}</td>
              ${result.hasUncertainty ? `<td>${escapeHtml(row.uncertainty === null ? "" : formatPredictedValue(row.uncertainty, precision))}</td>` : ""}
              <td>${escapeHtml(formatPredictedValue(row.score, precision))}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function scaleRecommendationValue(value, min, max, start, end) {
  if (max === min) return (start + end) / 2;
  return start + ((value - min) / (max - min)) * (end - start);
}

function renderRecommendationRankingPlot(result, t) {
  const rows = result.rows;
  if (!rows.length) return "";
  const values = rows.flatMap((row) => result.hasUncertainty
    ? [row.predicted, row.lowerBound ?? row.predicted, row.upperBound ?? row.predicted]
    : [row.predicted]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min || 1) * 0.08;
  const xMin = 1;
  const xMax = Math.max(1, rows.length);
  const points = rows.map((row) => {
    const x = scaleRecommendationValue(row.rank, xMin, xMax, 58, 500);
    const y = scaleRecommendationValue(row.predicted, min - pad, max + pad, 260, 28);
    return `${x},${y}`;
  }).join(" ");
  return `
    <article class="panel chart-panel">
      <h3>${escapeHtml(t("recommendation.rankingPlot"))}</h3>
      <svg class="chart-svg" viewBox="0 0 540 310" role="img" aria-label="${escapeHtml(t("recommendation.rankingPlot"))}">
        <line class="chart-axis" x1="58" y1="260" x2="500" y2="260"></line>
        <line class="chart-axis" x1="58" y1="260" x2="58" y2="28"></line>
        <polyline class="recommendation-rank-line" points="${points}"></polyline>
        <text x="278" y="298" text-anchor="middle">${escapeHtml(t("recommendation.rank"))}</text>
        <text x="18" y="150" text-anchor="middle" transform="rotate(-90 18 150)">${escapeHtml(result.target)}</text>
      </svg>
    </article>
  `;
}

function renderRecommendationResults(project, result, t) {
  if (!result?.rows?.length) {
    return `<section class="panel"><div class="empty-state">${escapeHtml(t("recommendation.noResults"))}</div></section>`;
  }
  const filter = recommendationFilterByProject.get(project.projectId) || "";
  const countLines = [
    t("recommendation.estimatedBeforeConstraints", { count: result.estimatedCandidateCount ?? result.candidateCount }),
    t("recommendation.validAfterConstraints", { count: result.validCandidateCount ?? result.candidateCount })
  ];
  if (result.autoSwitchedToRandom) countLines.push(t("recommendation.fullGridTooLargeRandom"));
  return `
    <section class="panel stack">
      <div class="toolbar">
        <div>
          <h3>${escapeHtml(t("recommendation.results"))}</h3>
          <p class="project-meta-line">${escapeHtml(t("recommendation.generatedSummary", { count: result.rows.length, total: result.candidateCount, target: result.target }))}</p>
        </div>
        <div class="toolbar-right">
          <input id="recommendationFilter" type="search" value="${escapeHtml(filter)}" placeholder="${escapeHtml(t("recommendation.filter"))}" aria-label="${escapeHtml(t("recommendation.filter"))}">
        </div>
      </div>
      <div class="form-actions">
        <button type="button" id="exportRecommendationCsv">${escapeHtml(t("recommendation.exportCsv"))}</button>
        <button type="button" id="saveRecommendationTable">${escapeHtml(t("recommendation.saveTable"))}</button>
        <button type="button" id="createRecommendationProject">${escapeHtml(t("recommendation.createProject"))}</button>
        <button type="button" id="copyRecommendationCandidate">${escapeHtml(t("recommendation.copyTop"))}</button>
        <button type="button" id="addRecommendationToPrediction">${escapeHtml(t("recommendation.addToPrediction"))}</button>
      </div>
      ${renderRecommendationNotice(countLines, Boolean(result.autoSwitchedToRandom))}
      ${renderRecommendationTable(project, result, t)}
    </section>
    <section class="chart-grid">${renderRecommendationRankingPlot(result, t)}</section>
  `;
}

function recommendationCandidateText(row, result) {
  const lines = [
    `Rank: ${row.rank}`,
    ...result.featureNames.map((feature) => `${feature}: ${row.features[feature]}`),
    `Predicted ${result.target}: ${row.predicted}`
  ];
  if (Number.isFinite(row.uncertainty)) lines.push(`Uncertainty: ${row.uncertainty}`);
  return lines.join("\n");
}

async function copyRecommendationCandidate(row, result, notify, t) {
  try {
    await navigator.clipboard.writeText(recommendationCandidateText(row, result));
    notify(t("recommendation.copied"));
  } catch (error) {
    console.warn("Clipboard copy failed.", error);
    notify(t("recommendation.copyFailed"), "error");
  }
}

function addDefaultFeatureRange(project, model, settings) {
  const used = new Set(settings.featureRanges.map((range) => range.feature));
  const feature = model.features.find((name) => !used.has(name)) || model.features[0] || "";
  return feature ? { ...defaultFeatureRange(project, model, feature), id: createId("feature_range") } : {
    id: createId("feature_range"),
    feature,
    mode: "range",
    value: 0,
    min: 0,
    max: 1,
    step: 0.1,
    observedValues: []
  };
}

function bindRecommendationResults(container, project, result, onChange, notify, t, actions) {
  container.querySelector("#recommendationFilter")?.addEventListener("input", (event) => {
    const cursor = event.target.selectionStart;
    recommendationFilterByProject.set(project.projectId, event.target.value);
    renderRecommendationView(container, project, onChange, notify, t, actions);
    const nextFilter = container.querySelector("#recommendationFilter");
    nextFilter?.focus();
    nextFilter?.setSelectionRange(cursor, cursor);
  });

  container.querySelectorAll("[data-recommendation-sort]").forEach((button) => {
    button.addEventListener("click", () => {
      const current = recommendationSortByProject.get(project.projectId);
      const field = button.dataset.recommendationSort;
      const direction = current?.field === field && current.direction === "asc" ? "desc" : "asc";
      recommendationSortByProject.set(project.projectId, { field, direction });
      renderRecommendationView(container, project, onChange, notify, t, actions);
    });
  });

  container.querySelectorAll(".recommendation-row-radio").forEach((radio) => {
    radio.addEventListener("change", () => {
      recommendationSelectedByProject.set(project.projectId, radio.value);
    });
  });

  container.querySelector("#exportRecommendationCsv")?.addEventListener("click", () => exportRecommendationCsv(project, result));
  container.querySelector("#saveRecommendationTable")?.addEventListener("click", () => {
    saveRecommendationTable(project, result);
    onChange({ rerender: false });
    notify(t("recommendation.savedTable"));
  });
  container.querySelector("#createRecommendationProject")?.addEventListener("click", () => actions.createProjectFromRecommendations?.(project, result));
  container.querySelector("#copyRecommendationCandidate")?.addEventListener("click", () => {
    const row = selectedRecommendationRow(project, result);
    if (row) copyRecommendationCandidate(row, result, notify, t);
  });
  container.querySelector("#addRecommendationToPrediction")?.addEventListener("click", () => {
    const row = selectedRecommendationRow(project, result);
    if (row) actions.addCandidateToPrediction?.(row, result);
  });
}

function renderRecommendationView(container, project, onChange = () => {}, notify = () => {}, t = (key) => key, actions = {}) {
  const models = recommendationModels(project);
  const saved = project.recommendationSettings || {};
  const model = models.find((item) => item.id === saved.modelId) || models[0];

  if (!model) {
    container.innerHTML = `
      <div class="view-header">
        <div>
          <h2>${escapeHtml(t("nav.recommendation"))}</h2>
          <p>${escapeHtml(t("recommendation.explanation"))}</p>
        </div>
      </div>
      <section class="panel"><div class="empty-state">${escapeHtml(t("recommendation.noModel"))}</div></section>
    `;
    return;
  }

  const settings = currentRecommendationSettings(project, model);
  const result = project.recommendationResults;
  container.innerHTML = `
    <div class="view-header">
      <div>
        <h2>${escapeHtml(t("nav.recommendation"))}</h2>
        <p>${escapeHtml(t("recommendation.explanation"))}</p>
      </div>
    </div>
    ${renderRecommendationForm(project, models, model, settings, t)}
    ${renderRecommendationResults(project, result, t)}
  `;

  const persistSettings = (nextSettings, rerender = false) => {
    project.recommendationSettings = nextSettings;
    onChange({ rerender });
  };

  container.querySelector("#recommendationModelSelect")?.addEventListener("change", (event) => {
    const nextModel = models.find((item) => item.id === event.target.value);
    if (!nextModel) return;
    persistSettings({ ...settings, modelId: nextModel.id, target: nextModel.target, featureRanges: [], removedFeatures: [] }, true);
  });

  container.querySelector("#addFeatureRange")?.addEventListener("click", () => {
    const nextSettings = readRecommendationSettingsFromForm(container.querySelector("#recommendationForm"), project, model);
    nextSettings.featureRanges.push(addDefaultFeatureRange(project, model, nextSettings));
    nextSettings.removedFeatures = model.features.filter((feature) => !nextSettings.featureRanges.some((range) => range.feature === feature));
    persistSettings(nextSettings, true);
  });

  container.querySelectorAll("[data-remove-feature-range]").forEach((button) => {
    button.addEventListener("click", () => {
      const nextSettings = readRecommendationSettingsFromForm(container.querySelector("#recommendationForm"), project, model);
      const removed = nextSettings.featureRanges.find((range) => range.id === button.dataset.removeFeatureRange)?.feature;
      nextSettings.featureRanges = nextSettings.featureRanges.filter((range) => range.id !== button.dataset.removeFeatureRange);
      nextSettings.removedFeatures = model.features.filter((feature) => !nextSettings.featureRanges.some((range) => range.feature === feature));
      if (removed && !nextSettings.removedFeatures.includes(removed)) nextSettings.removedFeatures.push(removed);
      persistSettings(nextSettings, true);
    });
  });

  container.querySelector("#recommendationForm")?.addEventListener("change", (event) => {
    if (event.target.closest("[data-remove-feature-range]")) return;
    const nextSettings = readRecommendationSettingsFromForm(event.currentTarget, project, model);
    if (event.target.matches('select[name^="rangeFeature_"]')) {
      const index = Number(event.target.name.split("_").pop());
      const range = nextSettings.featureRanges[index];
      if (range?.feature) {
        const defaults = defaultFeatureRange(project, model, range.feature);
        nextSettings.featureRanges[index] = { ...defaults, id: range.id };
      }
    }
    persistSettings(nextSettings, true);
  });

  container.querySelector("#recommendationForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const selectedModel = models.find((item) => item.id === event.currentTarget.elements.namedItem("modelId").value) || model;
    try {
      const nextSettings = readRecommendationSettingsFromForm(event.currentTarget, project, selectedModel);
      const nextResult = generateRecommendations(project, selectedModel, nextSettings, t);
      project.recommendationSettings = nextSettings;
      project.recommendationResults = nextResult;
      recommendationSelectedByProject.set(project.projectId, nextResult.rows[0]?.id || "");
      onChange({ rerender: true });
      notify(t("recommendation.generated", { count: nextResult.rows.length }));
    } catch (error) {
      notify(error.message || t("recommendation.noCandidates"), "error");
    }
  });

  bindRecommendationResults(container, project, result, onChange, notify, t, actions);
}

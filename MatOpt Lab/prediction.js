function latestPredictionModel(project) {
  return (project.trainedModels || []).find(canPredictRegressionModel);
}

function predictionInputValue(project, model, feature, index) {
  const saved = project.predictionSettings || {};
  if ((saved.modelId && saved.modelId !== model.id) || (saved.target && saved.target !== model.target)) {
    return model.featureDefaults?.[index] ?? 0;
  }
  const savedValue = saved.values?.[feature];
  return savedValue ?? model.featureDefaults?.[index] ?? 0;
}

function renderPredictionInputs(project, model) {
  return model.features.map((feature, index) => `
    <label>
      ${escapeHtml(feature)}
      <input name="feature_${index}" data-feature-index="${index}" type="number" step="any" value="${escapeHtml(formatMetric(Number(predictionInputValue(project, model, feature, index)), 4))}">
    </label>
  `).join("");
}

function renderPredictionView(container, project, onChange = () => {}, notify = () => {}, t = (key) => key) {
  const model = latestPredictionModel(project);
  container.innerHTML = `
    <div class="view-header">
      <div>
        <h2>${escapeHtml(t("nav.prediction"))}</h2>
        <p>${escapeHtml(model ? t("predictionPage.model", { date: formatDate(model.trainedAt, undefined) }) : t("predictionPage.subtitle"))}</p>
      </div>
    </div>
    ${model ? `
      <section class="panel">
        <h3>${escapeHtml(t("predictionPage.inputs"))}</h3>
        <form id="predictionForm" class="form-grid" autocomplete="off">
          ${renderPredictionInputs(project, model)}
          <div class="form-actions span-2">
            <button class="button-primary" type="submit">${escapeHtml(t("predictionPage.predict"))}</button>
          </div>
        </form>
        <div id="predictionResult" class="prediction-result" aria-live="polite"></div>
      </section>
    ` : `
      <section class="panel">
        <div class="empty-state">${escapeHtml(t("predictionPage.empty"))}</div>
      </section>
    `}
  `;

  container.querySelector("#predictionForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = Array.from(event.currentTarget.querySelectorAll("[data-feature-index]"))
      .sort((a, b) => Number(a.dataset.featureIndex) - Number(b.dataset.featureIndex))
      .map((input) => Number(input.value));
    if (values.some((value) => Number.isNaN(value))) {
      notify(t("ml.notEnoughData"), "error");
      return;
    }
    const prediction = predictRegressionModel(model, values);
    project.predictionSettings = {
      modelId: model.id,
      target: model.target,
      values: Object.fromEntries(model.features.map((feature, index) => [feature, values[index]])),
      updatedAt: nowIso()
    };
    onChange({ rerender: false });
    const result = container.querySelector("#predictionResult");
    const targetColumn = project.columns.find((column) => column.name === model.target);
    const unit = targetColumn?.unit ? ` ${targetColumn.unit}` : "";
    if (Number.isFinite(prediction.uncertainty)) {
      result.innerHTML = `
        <div>${escapeHtml(t("predictionPage.predictedValue", { value: `${formatMetric(prediction.predicted, 5)}${unit}` }))}</div>
        <div>${escapeHtml(t("predictionPage.uncertainty", { value: `${formatMetric(prediction.uncertainty, 5)}${unit}` }))}</div>
      `;
    } else {
      result.textContent = t("predictionPage.result", {
        target: model.target,
        value: formatMetric(prediction.predicted, 5)
      });
    }
  });
}

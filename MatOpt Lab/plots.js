const plotColors = ["#287c75", "#6f527d", "#8a620f", "#b43d30", "#2f5f9e", "#477a35", "#8b4c6f", "#59636f"];
const insightModeByProject = new Map();
const insightSelectedRowByProject = new Map();
const GPR_INSIGHT_OVERLAYS = {
  "__gpr_predicted__": "plotsPage.gprPredicted",
  "__gpr_uncertainty__": "plotsPage.gprUncertainty",
  "__gpr_residual__": "plotsPage.gprResidual"
};

function plotColumnByName(project, name) {
  return project.columns.find((column) => column.name === name);
}

function scaledPlotValue(value, min, max, start, end) {
  if (max === min) return (start + end) / 2;
  return start + ((value - min) / (max - min)) * (end - start);
}

function columnWithUnit(column) {
  return column.unit ? `${column.name} [${column.unit}]` : column.name;
}

function isInsightNumericColumn(column) {
  return column && column.type === "number";
}

function isInsightCategoryColumn(column) {
  return column && ["text", "category", "boolean", "date"].includes(column.type);
}

function latestGprInsightModel(project) {
  return (project.trainedModels || []).find((model) => model.model === "gaussianProcessRegression" && model.task === "regression");
}

function isGprInsightOverlay(name) {
  return Object.prototype.hasOwnProperty.call(GPR_INSIGHT_OVERLAYS, name);
}

function gprInsightOverlayLabel(name, t = (key) => key) {
  const key = GPR_INSIGHT_OVERLAYS[name];
  return key ? t(key) : name;
}

function gprOverlayValue(project, model, row, overlayName) {
  if (!model || !isGprInsightOverlay(overlayName)) return null;
  const featureValues = model.features.map((feature) => {
    const column = plotColumnByName(project, feature);
    return Number(row.cells?.[column?.id]);
  });
  if (featureValues.some((value) => Number.isNaN(value))) return null;
  const prediction = predictRegressionModel(model, featureValues);
  if (overlayName === "__gpr_predicted__") return prediction.predicted;
  if (overlayName === "__gpr_uncertainty__") return prediction.uncertainty;
  const targetColumn = plotColumnByName(project, model.target);
  const actual = Number(row.cells?.[targetColumn?.id]);
  return Number.isNaN(actual) ? null : actual - prediction.predicted;
}

function collectPlotPoints(project, plot) {
  const xColumn = plotColumnByName(project, plot.xColumn);
  const yColumn = plotColumnByName(project, plot.yColumn);
  const groupColumn = plot.groupColumn ? plotColumnByName(project, plot.groupColumn) : null;
  if (!xColumn || !yColumn) return [];

  return project.rows.map((row) => {
    const x = Number(row.cells?.[xColumn.id]);
    const y = Number(row.cells?.[yColumn.id]);
    if (Number.isNaN(x) || Number.isNaN(y)) return null;
    return {
      x,
      y,
      group: groupColumn ? String(row.cells?.[groupColumn.id] ?? "") : ""
    };
  }).filter(Boolean);
}

function renderPlotSvg(project, plot, t) {
  const points = collectPlotPoints(project, plot);
  if (points.length < 2) {
    return `<div class="empty-state">${escapeHtml(t("plotsPage.noRenderableData"))}</div>`;
  }

  const xValues = points.map((point) => point.x);
  const yValues = points.map((point) => point.y);
  const xMin = Math.min(...xValues);
  const xMax = Math.max(...xValues);
  const yMin = Math.min(...yValues);
  const yMax = Math.max(...yValues);
  const xPad = (xMax - xMin || 1) * 0.08;
  const yPad = (yMax - yMin || 1) * 0.08;
  const groups = [...new Set(points.map((point) => point.group))];
  const groupColor = new Map(groups.map((group, index) => [group, plotColors[index % plotColors.length]]));
  const circles = points.map((point) => {
    const x = scaledPlotValue(point.x, xMin - xPad, xMax + xPad, 58, 500);
    const y = scaledPlotValue(point.y, yMin - yPad, yMax + yPad, 260, 28);
    return `<circle cx="${x}" cy="${y}" r="4" fill="${groupColor.get(point.group) || plotColors[0]}"></circle>`;
  }).join("");
  const legend = groups.length > 1 ? `
    <div class="plot-legend">
      ${groups.slice(0, 8).map((group) => `
        <span><i style="background:${escapeHtml(groupColor.get(group))}"></i>${escapeHtml(group || "-")}</span>
      `).join("")}
    </div>
  ` : "";

  return `
    <svg class="chart-svg" viewBox="0 0 540 310" role="img" aria-label="${escapeHtml(plot.title)}">
      <line class="chart-axis" x1="58" y1="260" x2="500" y2="260"></line>
      <line class="chart-axis" x1="58" y1="260" x2="58" y2="28"></line>
      <g class="chart-points">${circles}</g>
      <text x="278" y="298" text-anchor="middle">${escapeHtml(plot.xColumn)}</text>
      <text x="18" y="150" text-anchor="middle" transform="rotate(-90 18 150)">${escapeHtml(plot.yColumn)}</text>
    </svg>
    ${legend}
  `;
}

function renderPlotPresets(project, t) {
  const plots = Array.isArray(project.plotSettings) ? project.plotSettings : [];
  return plots.length ? `
    <section class="chart-grid">
      ${plots.map((plot) => `
        <article class="panel chart-panel">
          <h3>${escapeHtml(plot.title)}</h3>
          <p class="project-meta-line">
            ${escapeHtml(t("plotsPage.xAxis"))}: ${escapeHtml(plot.xColumn)}
            | ${escapeHtml(t("plotsPage.yAxis"))}: ${escapeHtml(plot.yColumn)}
            ${plot.groupColumn ? `| ${escapeHtml(t("plotsPage.group"))}: ${escapeHtml(plot.groupColumn)}` : ""}
          </p>
          ${renderPlotSvg(project, plot, t)}
        </article>
      `).join("")}
    </section>
  ` : `
    <section class="panel">
      <div class="empty-state">${escapeHtml(t("plotsPage.empty"))}</div>
    </section>
  `;
}

function defaultInsightVariables(project) {
  const saved = project.insightMapSettings?.variables || [];
  const savedNames = saved.filter((name) => plotColumnByName(project, name));
  if (savedNames.length >= 2) return savedNames;

  const numericNames = project.columns.filter(isInsightNumericColumn).map((column) => column.name);
  if (numericNames.length >= 2) return numericNames.slice(0, 7);

  return project.columns
    .filter((column) => column.role !== "ignored")
    .slice(0, 7)
    .map((column) => column.name);
}

function defaultInsightColor(project, variables) {
  const savedColor = project.insightMapSettings?.colorVariable;
  if (savedColor && isGprInsightOverlay(savedColor) && latestGprInsightModel(project)) return savedColor;
  if (savedColor && plotColumnByName(project, savedColor)) return savedColor;
  const target = project.columns.find((column) => column.role === "target" && isInsightNumericColumn(column));
  if (target) return target.name;
  const lastNumeric = [...variables].reverse().find((name) => isInsightNumericColumn(plotColumnByName(project, name)));
  return lastNumeric || variables[variables.length - 1] || project.columns[0]?.name || "";
}

function currentInsightSettings(project) {
  const variables = defaultInsightVariables(project);
  const settings = {
    variables,
    colorVariable: defaultInsightColor(project, variables),
    showCategoryVariables: Boolean(project.insightMapSettings?.showCategoryVariables)
  };
  if (!settings.showCategoryVariables) {
    settings.variables = settings.variables.filter((name) => isInsightNumericColumn(plotColumnByName(project, name)));
  }
  return settings;
}

function insightAvailableColumns(project, settings) {
  return project.columns.filter((column) => {
    if (column.role === "ignored") return false;
    if (isInsightNumericColumn(column)) return true;
    return settings.showCategoryVariables && isInsightCategoryColumn(column);
  });
}

function insightAxisDomain(project, column) {
  if (isInsightNumericColumn(column)) {
    const values = project.rows
      .map((row) => Number(row.cells?.[column.id]))
      .filter((value) => !Number.isNaN(value));
    if (!values.length) return null;
    return { type: "number", min: Math.min(...values), max: Math.max(...values) };
  }

  const values = [...new Set(project.rows.map((row) => String(row.cells?.[column.id] ?? "")).filter(Boolean))];
  return values.length ? { type: "category", values } : null;
}

function insightAxisY(value, domain, top, bottom) {
  if (!domain) return null;
  if (domain.type === "number") {
    const numeric = Number(value);
    if (Number.isNaN(numeric)) return null;
    return scaledPlotValue(numeric, domain.min, domain.max, bottom, top);
  }
  const text = String(value ?? "");
  const index = domain.values.indexOf(text);
  if (index === -1) return null;
  return scaledPlotValue(index, 0, Math.max(1, domain.values.length - 1), top, bottom);
}

function colorRamp(value, min, max) {
  const ratio = max === min ? 0.5 : Math.max(0, Math.min(1, (value - min) / (max - min)));
  const start = [111, 82, 125];
  const mid = [40, 124, 117];
  const end = [138, 98, 15];
  const left = ratio < 0.5 ? start : mid;
  const right = ratio < 0.5 ? mid : end;
  const local = ratio < 0.5 ? ratio * 2 : (ratio - 0.5) * 2;
  const rgb = left.map((item, index) => Math.round(item + (right[index] - item) * local));
  return `rgb(${rgb.join(",")})`;
}

function rowTooltip(project, row) {
  return project.columns
    .map((column) => `${columnWithUnit(column)}: ${row.cells?.[column.id] ?? ""}`)
    .join("\n");
}

function renderInsightVariableControls(project, settings, t) {
  const availableColumns = insightAvailableColumns(project, settings);
  const selected = new Set(settings.variables);
  return `
    <fieldset class="checkbox-list insight-variable-list">
      <legend>${escapeHtml(t("plotsPage.selectVariables"))}</legend>
      ${availableColumns.map((column) => `
        <label class="checkbox-row">
          <input type="checkbox" name="insightVariables" value="${escapeHtml(column.name)}" ${selected.has(column.name) ? "checked" : ""}>
          <span>${escapeHtml(columnWithUnit(column))}</span>
        </label>
      `).join("")}
    </fieldset>
  `;
}

function renderInsightOrderControls(project, settings, t) {
  const selectedColumns = settings.variables.map((name) => plotColumnByName(project, name)).filter(Boolean);
  if (!selectedColumns.length) return "";
  return `
    <div class="insight-order-list">
      ${selectedColumns.map((column, index) => `
        <div class="insight-order-item">
          <span>${escapeHtml(columnWithUnit(column))}</span>
          <button type="button" data-insight-move="up" data-variable="${escapeHtml(column.name)}" ${index === 0 ? "disabled" : ""}>${escapeHtml(t("plotsPage.moveUp"))}</button>
          <button type="button" data-insight-move="down" data-variable="${escapeHtml(column.name)}" ${index === selectedColumns.length - 1 ? "disabled" : ""}>${escapeHtml(t("plotsPage.moveDown"))}</button>
        </div>
      `).join("")}
    </div>
  `;
}

function renderInsightLegend(colorColumn, domain, t) {
  if (!colorColumn || !domain) return "";
  const label = typeof colorColumn === "string" ? colorColumn : columnWithUnit(colorColumn);
  if (domain.type === "number") {
    return `
      <div class="insight-legend">
        <strong>${escapeHtml(t("plotsPage.colorLegend"))}</strong>
        <div class="insight-gradient"></div>
        <div class="insight-legend-scale">
          <span>${escapeHtml(String(Math.round(domain.min * 1000) / 1000))}</span>
          <span>${escapeHtml(label)}</span>
          <span>${escapeHtml(String(Math.round(domain.max * 1000) / 1000))}</span>
        </div>
      </div>
    `;
  }

  return `
    <div class="insight-legend">
      <strong>${escapeHtml(t("plotsPage.colorLegend"))}</strong>
      <div class="plot-legend">
        ${domain.values.slice(0, 10).map((value, index) => `
          <span><i style="background:${escapeHtml(plotColors[index % plotColors.length])}"></i>${escapeHtml(value)}</span>
        `).join("")}
      </div>
    </div>
  `;
}

function renderSelectedInsightRow(project, selectedRowId, t) {
  const row = project.rows.find((item) => item.id === selectedRowId);
  if (!row) {
    return `
      <section class="panel">
        <h3>${escapeHtml(t("plotsPage.selectedRow"))}</h3>
        <div class="empty-state">${escapeHtml(t("plotsPage.noSelectedRow"))}</div>
      </section>
    `;
  }

  return `
    <section class="panel">
      <h3>${escapeHtml(t("plotsPage.selectedRow"))}</h3>
      <dl class="summary-list insight-row-details">
        ${project.columns.map((column) => `
          <dt>${escapeHtml(columnWithUnit(column))}</dt>
          <dd>${escapeHtml(row.cells?.[column.id] ?? "")}</dd>
        `).join("")}
      </dl>
    </section>
  `;
}

function renderInsightMap(project, settings, t) {
  if (!project) return `<section class="panel"><div class="empty-state">${escapeHtml(t("plotsPage.noProject"))}</div></section>`;
  if (!project.columns.length) return `<section class="panel"><div class="empty-state">${escapeHtml(t("plotsPage.noColumnsInsight"))}</div></section>`;
  if (!project.rows.length) return `<section class="panel"><div class="empty-state">${escapeHtml(t("plotsPage.noRowsInsight"))}</div></section>`;

  const selectedColumns = settings.variables.map((name) => plotColumnByName(project, name)).filter(Boolean);
  if (selectedColumns.length < 2) {
    return `<section class="panel"><div class="empty-state">${escapeHtml(t("plotsPage.noInsightVariables"))}</div></section>`;
  }

  const axisDomains = selectedColumns.map((column) => insightAxisDomain(project, column));
  const gprModel = latestGprInsightModel(project);
  const colorOverlay = isGprInsightOverlay(settings.colorVariable) ? settings.colorVariable : "";
  const colorColumn = colorOverlay ? null : plotColumnByName(project, settings.colorVariable);
  const colorDomain = colorOverlay ? (() => {
    const values = project.rows
      .map((row) => gprOverlayValue(project, gprModel, row, colorOverlay))
      .filter((value) => Number.isFinite(value));
    return values.length ? { type: "number", min: Math.min(...values), max: Math.max(...values) } : null;
  })() : (colorColumn ? insightAxisDomain(project, colorColumn) : null);
  const top = 40;
  const bottom = 326;
  const width = Math.max(760, 120 + selectedColumns.length * 126);
  const height = 430;
  const axisSpacing = selectedColumns.length === 1 ? 0 : (width - 150) / (selectedColumns.length - 1);
  const axisXs = selectedColumns.map((_, index) => 75 + index * axisSpacing);
  const colorCategories = colorDomain?.type === "category" ? colorDomain.values : [];
  const shownRows = [];

  const lines = project.rows.map((row) => {
    const points = selectedColumns.map((column, index) => {
      const y = insightAxisY(row.cells?.[column.id], axisDomains[index], top, bottom);
      return y === null ? null : `${axisXs[index]},${y}`;
    });
    if (points.some((point) => point === null)) return "";
    shownRows.push(row);

    let stroke = "#287c75";
    if ((colorColumn || colorOverlay) && colorDomain) {
      const raw = colorOverlay ? gprOverlayValue(project, gprModel, row, colorOverlay) : row.cells?.[colorColumn.id];
      if (colorDomain.type === "number") {
        const value = Number(raw);
        if (!Number.isNaN(value)) stroke = colorRamp(value, colorDomain.min, colorDomain.max);
      } else {
        const index = Math.max(0, colorCategories.indexOf(String(raw ?? "")));
        stroke = plotColors[index % plotColors.length];
      }
    }

    const selected = insightSelectedRowByProject.get(project.projectId) === row.id;
    return `
      <polyline
        class="insight-line-hit"
        points="${points.join(" ")}"
        data-insight-row-id="${escapeHtml(row.id)}"
      >
        <title>${escapeHtml(rowTooltip(project, row))}</title>
      </polyline>
      <polyline
        class="insight-line ${selected ? "is-selected" : ""}"
        points="${points.join(" ")}"
        stroke="${escapeHtml(stroke)}"
      ></polyline>
    `;
  }).join("");

  const axes = selectedColumns.map((column, index) => {
    const x = axisXs[index];
    const domain = axisDomains[index];
    const tickLabels = domain?.type === "number"
      ? [
          { y: bottom, label: String(Math.round(domain.min * 1000) / 1000) },
          { y: top, label: String(Math.round(domain.max * 1000) / 1000) }
        ]
      : (domain?.values || []).slice(0, 6).map((value, valueIndex, values) => ({
          y: scaledPlotValue(valueIndex, 0, Math.max(1, values.length - 1), top, bottom),
          label: value
        }));
    return `
      <g class="insight-axis">
        <line x1="${x}" y1="${top}" x2="${x}" y2="${bottom}"></line>
        ${tickLabels.map((tick) => `
          <line class="insight-tick" x1="${x - 5}" y1="${tick.y}" x2="${x + 5}" y2="${tick.y}"></line>
          <text class="insight-tick-label" x="${x + 8}" y="${tick.y + 4}">${escapeHtml(tick.label)}</text>
        `).join("")}
        <text class="insight-axis-label" x="${x}" y="${height - 42}" transform="rotate(-28 ${x} ${height - 42})">${escapeHtml(columnWithUnit(column))}</text>
      </g>
    `;
  }).join("");
  const colorLabel = colorOverlay ? gprInsightOverlayLabel(colorOverlay, t) : colorColumn;

  return `
    <section class="panel stack">
      <div class="insight-map-header">
        <div>
          <h3>${escapeHtml(t("plotsPage.insightTitle"))}</h3>
          <p class="muted">${escapeHtml(t("plotsPage.insightDescription"))}</p>
        </div>
        <p class="project-meta-line">${escapeHtml(t("plotsPage.rowsShown", { shown: shownRows.length, total: project.rows.length }))}</p>
      </div>
      <div class="insight-map-wrap">
        <svg class="insight-map-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(t("plotsPage.insightTitle"))}">
          <rect class="insight-map-bg" x="0" y="0" width="${width}" height="${height}"></rect>
          <g class="insight-lines">${lines}</g>
          <g class="insight-axes">${axes}</g>
        </svg>
        ${renderInsightLegend(colorLabel, colorDomain, t)}
      </div>
    </section>
  `;
}

function activePlotsMode(project) {
  return insightModeByProject.get(project.projectId) || (project.insightMapSettings?.variables?.length ? "insight" : "presets");
}

function saveInsightSettings(project, settings, container, onChange, t) {
  project.insightMapSettings = {
    variables: settings.variables,
    colorVariable: settings.colorVariable,
    showCategoryVariables: Boolean(settings.showCategoryVariables)
  };
  onChange({ rerender: false });
  renderPlotsView(container, project, onChange, t);
}

function parseInsightPoints(value) {
  return String(value || "")
    .trim()
    .split(/\s+/)
    .map((pair) => pair.split(",").map(Number))
    .filter((point) => point.length === 2 && point.every((item) => !Number.isNaN(item)));
}

function distanceToSegment(point, start, end) {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  if (dx === 0 && dy === 0) return Math.hypot(point.x - start[0], point.y - start[1]);
  const ratio = Math.max(0, Math.min(1, ((point.x - start[0]) * dx + (point.y - start[1]) * dy) / (dx * dx + dy * dy)));
  const x = start[0] + ratio * dx;
  const y = start[1] + ratio * dy;
  return Math.hypot(point.x - x, point.y - y);
}

function nearestInsightRowId(svg, event) {
  const matrix = svg.getScreenCTM();
  if (!matrix) return "";
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  const localPoint = point.matrixTransform(matrix.inverse());
  let bestRowId = "";
  let bestDistance = Infinity;

  svg.querySelectorAll(".insight-line-hit").forEach((line) => {
    const points = parseInsightPoints(line.getAttribute("points"));
    for (let index = 0; index < points.length - 1; index += 1) {
      const distance = distanceToSegment(localPoint, points[index], points[index + 1]);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestRowId = line.dataset.insightRowId || "";
      }
    }
  });

  return bestRowId;
}

function renderInsightControls(project, settings, t) {
  const columnOptions = project.columns
    .filter((column) => column.role !== "ignored")
    .map((column) => `
      <option value="${escapeHtml(column.name)}" ${column.name === settings.colorVariable ? "selected" : ""}>${escapeHtml(columnWithUnit(column))}</option>
    `).join("");
  const gprModel = latestGprInsightModel(project);
  const overlayOptions = gprModel ? Object.keys(GPR_INSIGHT_OVERLAYS).map((value) => `
    <option value="${escapeHtml(value)}" ${value === settings.colorVariable ? "selected" : ""}>${escapeHtml(gprInsightOverlayLabel(value, t))}</option>
  `).join("") : "";
  const colorOptions = `${columnOptions}${overlayOptions}`;

  return `
    <section class="panel stack">
      <div class="toolbar">
        <label class="compact-field">
          ${escapeHtml(t("plotsPage.colorBy"))}
          <select id="insightColorVariable">${colorOptions}</select>
        </label>
        <label class="checkbox-row">
          <input type="checkbox" id="insightShowCategories" ${settings.showCategoryVariables ? "checked" : ""}>
          <span>${escapeHtml(t("plotsPage.showCategoryVariables"))}</span>
        </label>
        <button type="button" id="resetInsightMap">${escapeHtml(t("plotsPage.resetInsight"))}</button>
      </div>
      ${renderInsightVariableControls(project, settings, t)}
      ${renderInsightOrderControls(project, settings, t)}
    </section>
  `;
}

function renderPlotsView(container, project, onChange = () => {}, t = (key) => key) {
  if (!project) {
    container.innerHTML = `<section class="panel"><div class="empty-state">${escapeHtml(t("plotsPage.noProject"))}</div></section>`;
    return;
  }
  const mode = project ? activePlotsMode(project) : "presets";
  const settings = project ? currentInsightSettings(project) : { variables: [], colorVariable: "", showCategoryVariables: false };
  container.innerHTML = `
    <div class="view-header">
      <div>
        <h2>${escapeHtml(t("nav.plots"))}</h2>
        <p>${escapeHtml(mode === "insight" ? t("plotsPage.insightDescription") : t("plotsPage.subtitle"))}</p>
      </div>
    </div>
    <div class="mode-tabs" role="tablist" aria-label="${escapeHtml(t("nav.plots"))}">
      <button type="button" class="${mode === "presets" ? "is-active" : ""}" data-plots-mode="presets">${escapeHtml(t("plotsPage.plotPresets"))}</button>
      <button type="button" class="${mode === "insight" ? "is-active" : ""}" data-plots-mode="insight">${escapeHtml(t("plotsPage.insightMap"))}</button>
    </div>
    ${mode === "insight" ? `
      ${renderInsightControls(project, settings, t)}
      ${renderInsightMap(project, settings, t)}
      ${renderSelectedInsightRow(project, insightSelectedRowByProject.get(project.projectId), t)}
    ` : renderPlotPresets(project, t)}
  `;

  container.querySelectorAll("[data-plots-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      insightModeByProject.set(project.projectId, button.dataset.plotsMode);
      renderPlotsView(container, project, onChange, t);
    });
  });

  container.querySelector("#insightColorVariable")?.addEventListener("change", (event) => {
    saveInsightSettings(project, { ...settings, colorVariable: event.target.value }, container, onChange, t);
  });

  container.querySelector("#insightShowCategories")?.addEventListener("change", (event) => {
    const nextSettings = { ...settings, showCategoryVariables: event.target.checked };
    const availableNames = new Set(insightAvailableColumns(project, nextSettings).map((column) => column.name));
    nextSettings.variables = nextSettings.variables.filter((name) => availableNames.has(name));
    if (nextSettings.variables.length < 2) nextSettings.variables = defaultInsightVariables({ ...project, insightMapSettings: nextSettings });
    saveInsightSettings(project, nextSettings, container, onChange, t);
  });

  container.querySelectorAll("input[name='insightVariables']").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const checked = new Set(Array.from(container.querySelectorAll("input[name='insightVariables']:checked")).map((input) => input.value));
      const currentOrder = settings.variables.filter((name) => checked.has(name));
      const additions = insightAvailableColumns(project, settings)
        .map((column) => column.name)
        .filter((name) => checked.has(name) && !currentOrder.includes(name));
      saveInsightSettings(project, { ...settings, variables: [...currentOrder, ...additions] }, container, onChange, t);
    });
  });

  container.querySelectorAll("[data-insight-move]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = settings.variables.indexOf(button.dataset.variable);
      if (index === -1) return;
      const nextVariables = [...settings.variables];
      const delta = button.dataset.insightMove === "up" ? -1 : 1;
      const nextIndex = index + delta;
      if (nextIndex < 0 || nextIndex >= nextVariables.length) return;
      [nextVariables[index], nextVariables[nextIndex]] = [nextVariables[nextIndex], nextVariables[index]];
      saveInsightSettings(project, { ...settings, variables: nextVariables }, container, onChange, t);
    });
  });

  container.querySelector("#resetInsightMap")?.addEventListener("click", () => {
    project.insightMapSettings = {};
    insightSelectedRowByProject.delete(project.projectId);
    onChange({ rerender: false });
    renderPlotsView(container, project, onChange, t);
  });

  container.querySelectorAll("[data-insight-row-id]").forEach((line) => {
    line.addEventListener("click", (event) => {
      event.stopPropagation();
      insightSelectedRowByProject.set(project.projectId, line.dataset.insightRowId);
      renderPlotsView(container, project, onChange, t);
    });
  });

  container.querySelector(".insight-map-svg")?.addEventListener("click", (event) => {
    const directRowId = event.target.closest?.("[data-insight-row-id]")?.dataset.insightRowId;
    const rowId = directRowId || nearestInsightRowId(event.currentTarget, event);
    if (!rowId) return;
    insightSelectedRowByProject.set(project.projectId, rowId);
    renderPlotsView(container, project, onChange, t);
  });
}

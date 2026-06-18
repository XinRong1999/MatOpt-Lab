
const selectedRowsByProject = new Map();
const searchByProject = new Map();
const sortByProject = new Map();

function selectionFor(project) {
  if (!selectedRowsByProject.has(project.projectId)) {
    selectedRowsByProject.set(project.projectId, new Set());
  }
  return selectedRowsByProject.get(project.projectId);
}

function tableOptionTags(values, selected) {
  return values.map((value) => `
    <option value="${escapeHtml(value)}" ${String(value) === String(selected) ? "selected" : ""}>${escapeHtml(value)}</option>
  `).join("");
}

function displayHeader(column) {
  return column.unit ? `${column.name} [${column.unit}]` : column.name;
}

function rowMatches(project, row, search) {
  if (!search) return true;
  const haystack = project.columns
    .map((column) => row.cells?.[column.id] ?? "")
    .join(" ")
    .toLowerCase();
  return haystack.includes(search.toLowerCase());
}

function renderCell(column, row) {
  const value = row.cells?.[column.id] ?? "";
  const validation = validateCell(column, value);
  const invalidClass = validation.valid ? "" : "invalid-cell";
  const common = `data-cell-input data-row-id="${escapeHtml(row.id)}" data-column-id="${escapeHtml(column.id)}" title="${escapeHtml(validation.message)}"`;

  if (column.type === "boolean") {
    return `<td class="${invalidClass}"><input class="cell-checkbox" type="checkbox" ${common} ${value === true || value === "true" ? "checked" : ""}></td>`;
  }

  if (column.type === "category") {
    const options = [...(column.options || [])];
    if (value && !options.includes(value)) options.push(value);
    return `
      <td class="${invalidClass}">
        <select ${common}>
          <option value=""></option>
          ${tableOptionTags(options, value)}
        </select>
      </td>
    `;
  }

  if (column.type === "date") {
    return `<td class="${invalidClass}"><input type="date" ${common} value="${escapeHtml(String(value).slice(0, 10))}"></td>`;
  }

  return `<td class="${invalidClass}"><input type="text" ${common} value="${escapeHtml(value)}" inputmode="${column.type === "number" ? "decimal" : "text"}"></td>`;
}

function visibleRows(project) {
  const search = searchByProject.get(project.projectId) || "";
  return project.rows.filter((row) => rowMatches(project, row, search));
}

function compareValues(a, b, type) {
  if (type === "number") {
    const left = Number(a);
    const right = Number(b);
    if (!Number.isNaN(left) && !Number.isNaN(right)) return left - right;
  }
  return String(a ?? "").localeCompare(String(b ?? ""), undefined, { numeric: true, sensitivity: "base" });
}

function applyCellValidation(input, column, value) {
  const validation = validateCell(column, value);
  const cell = input.closest("td");
  if (!cell) return;
  cell.classList.toggle("invalid-cell", !validation.valid);
  input.title = validation.message;
}

function renderDataView(container, project, onChange, notify = () => {}, t = (key) => key) {
  const selection = selectionFor(project);
  const rows = visibleRows(project);
  const search = searchByProject.get(project.projectId) || "";
  const allVisibleSelected = rows.length > 0 && rows.every((row) => selection.has(row.id));

  container.innerHTML = `
    <div class="view-header">
      <div>
        <h2>${escapeHtml(t("nav.data"))}</h2>
        <p>${escapeHtml(t("dataPage.summary", { rows: project.rows.length, columns: project.columns.length }))}</p>
      </div>
    </div>

    <section class="panel">
      <div class="toolbar">
        <div class="toolbar-left">
          <button type="button" class="button-primary" id="addRowButton" ${project.columns.length ? "" : "disabled"}>${escapeHtml(t("dataPage.addRow"))}</button>
          <button type="button" id="duplicateRowsButton" ${selection.size ? "" : "disabled"}>${escapeHtml(t("dataPage.duplicateSelected"))}</button>
          <button type="button" class="button-danger" id="deleteRowsButton" ${selection.size ? "" : "disabled"}>${escapeHtml(t("dataPage.deleteSelected"))}</button>
        </div>
        <div class="toolbar-right">
          <input id="tableSearch" type="search" value="${escapeHtml(search)}" placeholder="${escapeHtml(t("dataPage.search"))}" aria-label="${escapeHtml(t("dataPage.search"))}">
          <button type="button" id="exportCsvButton" ${project.columns.length ? "" : "disabled"}>${escapeHtml(t("dataPage.exportCsv"))}</button>
          <button type="button" id="importCsvButton">${escapeHtml(t("dataPage.importCsv"))}</button>
          <input class="hidden-input" id="importCsvFile" type="file" accept=".csv,text/csv">
        </div>
      </div>

      ${project.columns.length ? `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th><input class="select-all" type="checkbox" ${allVisibleSelected ? "checked" : ""} aria-label="${escapeHtml(t("dataPage.selectAll"))}"></th>
                <th>#</th>
                ${project.columns.map((column) => `
                  <th>
                    <button class="sort-button" type="button" data-action="sort" data-column-id="${escapeHtml(column.id)}">
                      ${escapeHtml(displayHeader(column))}
                    </button>
                  </th>
                `).join("")}
              </tr>
            </thead>
            <tbody>
              ${rows.map((row, index) => `
                <tr data-row-id="${escapeHtml(row.id)}">
                  <td><input class="row-select" type="checkbox" ${selection.has(row.id) ? "checked" : ""} aria-label="${escapeHtml(t("dataPage.selectRow"))}"></td>
                  <td class="row-number">${index + 1}</td>
                  ${project.columns.map((column) => renderCell(column, row)).join("")}
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
        ${rows.length ? "" : `<div class="empty-state">${escapeHtml(t(project.rows.length ? "dataPage.noRowsMatch" : "dataPage.noRows"))}</div>`}
      ` : `<div class="empty-state">${escapeHtml(t("dataPage.noColumns"))}</div>`}
    </section>
  `;

  container.querySelector("#addRowButton")?.addEventListener("click", () => {
    const timestamp = nowIso();
    project.rows.push({ id: createId("row"), createdAt: timestamp, updatedAt: timestamp, cells: {} });
    onChange({ rerender: true });
  });

  container.querySelector("#duplicateRowsButton")?.addEventListener("click", () => {
    const selected = project.rows.filter((row) => selection.has(row.id));
    if (!selected.length) {
      notify(t("dataPage.selectOne"), "error");
      return;
    }
    const timestamp = nowIso();
    for (const row of selected) {
      project.rows.push({
        id: createId("row"),
        createdAt: timestamp,
        updatedAt: timestamp,
        cells: { ...(row.cells || {}) }
      });
    }
    selection.clear();
    onChange({ rerender: true });
  });

  container.querySelector("#deleteRowsButton")?.addEventListener("click", () => {
    if (!selection.size) return;
    const confirmed = confirm(t("dataPage.deleteRowsConfirm", { count: selection.size }));
    if (!confirmed) return;
    project.rows = project.rows.filter((row) => !selection.has(row.id));
    selection.clear();
    onChange({ rerender: true });
  });

  container.querySelector("#tableSearch")?.addEventListener("input", (event) => {
    const cursor = event.target.selectionStart;
    searchByProject.set(project.projectId, event.target.value);
    renderDataView(container, project, onChange, notify, t);
    const nextSearch = container.querySelector("#tableSearch");
    nextSearch.focus();
    nextSearch.setSelectionRange(cursor, cursor);
  });

  container.querySelector("#exportCsvButton")?.addEventListener("click", () => {
    exportProjectCsv(project);
  });

  const csvFileInput = container.querySelector("#importCsvFile");
  container.querySelector("#importCsvButton")?.addEventListener("click", () => csvFileInput.click());
  csvFileInput?.addEventListener("change", async (event) => {
    const [file] = event.target.files || [];
    if (!file) return;
    try {
      const text = await readFileAsText(file);
      importCsvIntoProject(project, text);
      notify(t("dataPage.csvImported"));
      onChange({ rerender: true });
    } catch (error) {
      notify(error.message || t("dataPage.csvImportFailed"), "error");
    } finally {
      csvFileInput.value = "";
    }
  });

  const table = container.querySelector(".data-table");
  if (!table) return;

  table.addEventListener("change", (event) => {
    if (event.target.classList.contains("select-all")) {
      if (event.target.checked) {
        rows.forEach((row) => selection.add(row.id));
      } else {
        rows.forEach((row) => selection.delete(row.id));
      }
      renderDataView(container, project, onChange, notify, t);
      return;
    }

    if (event.target.classList.contains("row-select")) {
      const rowId = event.target.closest("[data-row-id]").dataset.rowId;
      if (event.target.checked) selection.add(rowId);
      else selection.delete(rowId);
      renderDataView(container, project, onChange, notify, t);
      return;
    }

    if (event.target.hasAttribute("data-cell-input")) {
      const row = project.rows.find((item) => item.id === event.target.dataset.rowId);
      const column = project.columns.find((item) => item.id === event.target.dataset.columnId);
      if (!row || !column) return;
      row.cells = row.cells || {};
      row.cells[column.id] = column.type === "boolean" ? event.target.checked : event.target.value;
      row.updatedAt = nowIso();
      applyCellValidation(event.target, column, row.cells[column.id]);
      onChange({ rerender: false });
    }
  });

  table.addEventListener("input", (event) => {
    if (!event.target.hasAttribute("data-cell-input") || event.target.type === "checkbox") return;
    const row = project.rows.find((item) => item.id === event.target.dataset.rowId);
    const column = project.columns.find((item) => item.id === event.target.dataset.columnId);
    if (!row || !column) return;
    row.cells = row.cells || {};
    row.cells[column.id] = event.target.value;
    row.updatedAt = nowIso();
    applyCellValidation(event.target, column, row.cells[column.id]);
    onChange({ rerender: false });
  });

  table.addEventListener("click", (event) => {
    const action = event.target.dataset.action;
    if (action !== "sort") return;
    const column = project.columns.find((item) => item.id === event.target.dataset.columnId);
    if (!column) return;
    const current = sortByProject.get(project.projectId);
    const direction = current?.columnId === column.id && current.direction === "asc" ? "desc" : "asc";
    sortByProject.set(project.projectId, { columnId: column.id, direction });
    project.rows.sort((a, b) => {
      const result = compareValues(a.cells?.[column.id], b.cells?.[column.id], column.type);
      return direction === "asc" ? result : -result;
    });
    onChange({ rerender: true });
  });
}

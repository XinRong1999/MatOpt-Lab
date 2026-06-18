
const dataTypes = ["number", "text", "category", "boolean", "date"];
const roles = ["feature", "target", "metadata", "ignored"];

function columnOptionTags(values, selected, labelFor = (value) => value) {
  return values.map((value) => `
    <option value="${escapeHtml(value)}" ${value === selected ? "selected" : ""}>${escapeHtml(labelFor(value))}</option>
  `).join("");
}

function parseOptions(value) {
  return String(value || "")
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function renderColumnRows(project, t = (key) => key) {
  const duplicates = duplicateColumnNames(project.columns);
  return project.columns.map((column, index) => {
    const duplicate = duplicates.has(column.name.trim().toLowerCase());
    return `
      <tr data-column-id="${escapeHtml(column.id)}">
        <td>
          <input data-field="name" value="${escapeHtml(column.name)}" aria-label="${escapeHtml(t("columnsPage.name"))}">
          ${duplicate ? `<div class="column-name-warning">${escapeHtml(t("columnsPage.duplicateName"))}</div>` : ""}
        </td>
        <td>
          <select data-field="type" aria-label="${escapeHtml(t("columnsPage.type"))}">
            ${columnOptionTags(dataTypes, column.type, (value) => t(`columnType.${value}`))}
          </select>
        </td>
        <td><input data-field="unit" value="${escapeHtml(column.unit)}" aria-label="${escapeHtml(t("columnsPage.unit"))}"></td>
        <td>
          <select data-field="role" aria-label="${escapeHtml(t("columnsPage.role"))}">
            ${columnOptionTags(roles, column.role, (value) => t(`columnRole.${value}`))}
          </select>
        </td>
        <td><input class="cell-checkbox" type="checkbox" data-field="required" ${column.required ? "checked" : ""} aria-label="${escapeHtml(t("columnsPage.required"))}"></td>
        <td><textarea data-field="options" aria-label="${escapeHtml(t("columnsPage.options"))}">${escapeHtml((column.options || []).join("\n"))}</textarea></td>
        <td><textarea data-field="description" aria-label="${escapeHtml(t("columnsPage.description"))}">${escapeHtml(column.description || "")}</textarea></td>
        <td>
          <div class="table-actions">
            <button type="button" data-action="move-up" ${index === 0 ? "disabled" : ""}>${escapeHtml(t("columnsPage.up"))}</button>
            <button type="button" data-action="move-down" ${index === project.columns.length - 1 ? "disabled" : ""}>${escapeHtml(t("columnsPage.down"))}</button>
            <button type="button" class="button-danger" data-action="delete-column">${escapeHtml(t("project.delete"))}</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function renderColumnsView(container, project, onChange, notify = () => {}, t = (key) => key) {
  container.innerHTML = `
    <div class="view-header">
      <div>
        <h2>${escapeHtml(t("nav.columns"))}</h2>
        <p>${escapeHtml(t("columnsPage.summary", { count: project.columns.length }))}</p>
      </div>
      <div class="form-actions">
        <button type="button" class="button-primary" id="addColumnButton">${escapeHtml(t("columnsPage.add"))}</button>
      </div>
    </div>

    <section class="panel">
      <h3>${escapeHtml(t("columnsPage.definitions"))}</h3>
      ${project.columns.length ? `
        <div class="table-wrap">
          <table class="columns-table">
            <thead>
              <tr>
                <th>${escapeHtml(t("columnsPage.name"))}</th>
                <th>${escapeHtml(t("columnsPage.type"))}</th>
                <th>${escapeHtml(t("columnsPage.unit"))}</th>
                <th>${escapeHtml(t("columnsPage.role"))}</th>
                <th>${escapeHtml(t("columnsPage.required"))}</th>
                <th>${escapeHtml(t("columnsPage.options"))}</th>
                <th>${escapeHtml(t("columnsPage.description"))}</th>
                <th>${escapeHtml(t("columnsPage.actions"))}</th>
              </tr>
            </thead>
            <tbody>
              ${renderColumnRows(project, t)}
            </tbody>
          </table>
        </div>
      ` : `
        <div class="empty-state">
          <p>${escapeHtml(t("columnsPage.noColumns"))}</p>
          <button type="button" class="button-primary" id="emptyAddColumnButton">${escapeHtml(t("columnsPage.add"))}</button>
        </div>
      `}
    </section>
  `;

  const addColumn = () => {
    project.columns.push(createColumn("", {
      type: "number",
      unit: "",
      role: "feature",
      required: false,
      options: [],
      description: ""
    }));
    onChange({ rerender: true });
  };

  container.querySelector("#addColumnButton")?.addEventListener("click", addColumn);
  container.querySelector("#emptyAddColumnButton")?.addEventListener("click", addColumn);

  const table = container.querySelector(".columns-table");
  if (!table) return;

  const handleColumnEdit = (event) => {
    const field = event.target.dataset.field;
    if (!field) return;
    const row = event.target.closest("[data-column-id]");
    const column = project.columns.find((item) => item.id === row.dataset.columnId);
    if (!column) return;

    if (field === "required") {
      column.required = event.target.checked;
    } else if (field === "options") {
      column.options = parseOptions(event.target.value);
    } else {
      column[field] = event.target.value;
    }
    onChange({ rerender: false });
  };

  table.addEventListener("input", handleColumnEdit);
  table.addEventListener("change", handleColumnEdit);
  table.addEventListener("click", (event) => {
    const action = event.target.dataset.action;
    if (!action) return;
    const row = event.target.closest("[data-column-id]");
    const columnId = row.dataset.columnId;
    const index = project.columns.findIndex((column) => column.id === columnId);
    if (index === -1) return;

    if (action === "delete-column") {
      const column = project.columns[index];
      const confirmed = confirm(t("columnsPage.deleteConfirm", { name: column.name }));
      if (!confirmed) return;
      project.columns.splice(index, 1);
      for (const dataRow of project.rows) {
        if (dataRow.cells) delete dataRow.cells[columnId];
      }
      onChange({ rerender: true });
    }

    if (action === "move-up" && index > 0) {
      [project.columns[index - 1], project.columns[index]] = [project.columns[index], project.columns[index - 1]];
      onChange({ rerender: true });
    }

    if (action === "move-down" && index < project.columns.length - 1) {
      [project.columns[index + 1], project.columns[index]] = [project.columns[index], project.columns[index + 1]];
      onChange({ rerender: true });
    }
  });
}

function exportProjectFile(project, language = "") {
  const filename = `${sanitizeFileName(project.projectName)}.sdml.json`;
  const cleanProject = clone(project);
  delete cleanProject.templateId;
  delete cleanProject.template;
  const payload = JSON.stringify({
    ...cleanProject,
    fileType: PROJECT_FILE_TYPE,
    version: FILE_VERSION,
    language: project.language || language || ""
  }, null, 2);
  downloadTextFile(filename, payload, "application/json");
}

async function readProjectFile(file) {
  const text = await readFileAsText(file);
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error("The selected file is not valid JSON.");
  }
  validateProjectFile(raw);
  return normalizeProject(raw, { updatedAt: nowIso() });
}

function exportBackupFile(projects) {
  const payload = {
    fileType: BACKUP_FILE_TYPE,
    version: FILE_VERSION,
    exportedAt: nowIso(),
    projects: projects.map((project) => {
      const cleanProject = clone(project);
      delete cleanProject.templateId;
      delete cleanProject.template;
      return cleanProject;
    })
  };
  downloadTextFile(`MatOpt_Lab_backup_${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(payload, null, 2), "application/json");
}

async function readBackupFile(file) {
  const text = await readFileAsText(file);
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error("The selected backup is not valid JSON.");
  }
  if (!raw || ![BACKUP_FILE_TYPE, LEGACY_BACKUP_FILE_TYPE].includes(raw.fileType) || !Array.isArray(raw.projects)) {
    throw new Error("Backup file must contain fileType MatOptLabBackup and a projects array.");
  }
  return raw.projects.map((project) => normalizeProject(project, { updatedAt: nowIso() }));
}

function projectToCsv(project) {
  const headers = project.columns.map((column) => {
    const label = column.unit ? `${column.name} [${column.unit}]` : column.name;
    return csvEscape(label);
  });
  const lines = [headers.join(",")];
  for (const row of project.rows) {
    lines.push(project.columns.map((column) => csvEscape(row.cells?.[column.id] ?? "")).join(","));
  }
  return lines.join("\n");
}

function exportProjectCsv(project) {
  downloadTextFile(`${sanitizeFileName(project.projectName)}_data.csv`, projectToCsv(project), "text/csv");
}

function importCsvIntoProject(project, csvText) {
  const records = parseCsv(csvText).filter((row) => row.some((cell) => String(cell).trim() !== ""));
  if (records.length < 2) {
    throw new Error("CSV must include a header row and at least one data row.");
  }

  const headers = records[0].map((header) => splitHeaderUnit(header));
  const columnByName = new Map(project.columns.map((column) => [column.name.trim().toLowerCase(), column]));
  const importColumns = headers.map((header) => {
    const existing = columnByName.get(header.name.trim().toLowerCase());
    if (existing) return existing;
    const newColumn = createColumn(header.name, { type: "text", unit: header.unit, role: "feature" });
    project.columns.push(newColumn);
    columnByName.set(newColumn.name.trim().toLowerCase(), newColumn);
    return newColumn;
  });

  const timestamp = nowIso();
  for (const values of records.slice(1)) {
    const row = {
      id: createId("row"),
      createdAt: timestamp,
      updatedAt: timestamp,
      cells: {}
    };
    importColumns.forEach((column, index) => {
      row.cells[column.id] = values[index] ?? "";
    });
    project.rows.push(row);
  }
}

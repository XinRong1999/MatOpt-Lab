
const allowedTypes = new Set(["number", "text", "category", "boolean", "date"]);
const allowedRoles = new Set(["feature", "target", "metadata", "ignored"]);

function validateCell(column, value) {
  const empty = value === null || value === undefined || String(value).trim() === "";
  if (column.required && empty) {
    return { valid: false, message: "Required value is missing." };
  }
  if (empty) {
    return { valid: true, message: "" };
  }
  if (column.type === "number" && Number.isNaN(Number(value))) {
    return { valid: false, message: "Expected a number." };
  }
  if (column.type === "date" && Number.isNaN(new Date(value).getTime())) {
    return { valid: false, message: "Expected a valid date." };
  }
  return { valid: true, message: "" };
}

function duplicateColumnNames(columns) {
  const seen = new Set();
  const duplicates = new Set();
  for (const column of columns || []) {
    const key = String(column.name || "").trim().toLowerCase();
    if (!key) continue;
    if (seen.has(key)) duplicates.add(key);
    seen.add(key);
  }
  return duplicates;
}

function validateProjectFile(raw) {
  if (!raw || typeof raw !== "object") {
    throw new Error("Project file must contain a JSON object.");
  }
  if (![PROJECT_FILE_TYPE, LEGACY_PROJECT_FILE_TYPE].includes(raw.fileType)) {
    throw new Error("Project fileType must be MatOptLabProject.");
  }
  if (!Array.isArray(raw.columns)) {
    throw new Error("Project file must include a columns array.");
  }
  if (!Array.isArray(raw.rows)) {
    throw new Error("Project file must include a rows array.");
  }
  if (!raw.projectName || typeof raw.projectName !== "string") {
    throw new Error("Project file must include a projectName.");
  }
}

function normalizeProject(raw, options = {}) {
  validateProjectFile(raw);
  const timestamp = nowIso();
  const project = clone(raw);

  project.fileType = PROJECT_FILE_TYPE;
  project.version = project.version || FILE_VERSION;
  project.projectId = options.projectId || project.projectId || createId("project");
  project.projectName = options.projectName || project.projectName;
  project.createdAt = options.createdAt || project.createdAt || timestamp;
  project.updatedAt = options.updatedAt || timestamp;
  project.language = String(project.language || "");
  project.notes = project.notes || "";
  delete project.templateId;
  delete project.template;
  project.plotSettings = Array.isArray(project.plotSettings) ? project.plotSettings : [];
  project.insightMapSettings = project.insightMapSettings && typeof project.insightMapSettings === "object" ? project.insightMapSettings : {};
  project.mlSettings = project.mlSettings && typeof project.mlSettings === "object" ? project.mlSettings : {};
  project.predictionSettings = project.predictionSettings && typeof project.predictionSettings === "object" ? project.predictionSettings : {};
  project.recommendationSettings = project.recommendationSettings && typeof project.recommendationSettings === "object" ? project.recommendationSettings : {};
  project.recommendationResults = project.recommendationResults && typeof project.recommendationResults === "object" ? project.recommendationResults : null;
  project.recommendationTables = Array.isArray(project.recommendationTables) ? project.recommendationTables : [];
  project.trainedModels = Array.isArray(project.trainedModels) ? project.trainedModels : [];

  project.columns = project.columns.map((column) => ({
    id: column.id || createId("col"),
    name: column.name === undefined || column.name === null ? "Column" : String(column.name),
    type: column.type === "calculated" ? "number" : allowedTypes.has(column.type) ? column.type : "text",
    unit: String(column.unit || ""),
    role: allowedRoles.has(column.role) ? column.role : "feature",
    required: Boolean(column.required),
    options: Array.isArray(column.options) ? column.options.map(String) : [],
    description: String(column.description || "")
  }));

  const columnIds = new Set(project.columns.map((column) => column.id));
  project.rows = project.rows.map((row) => {
    const cells = row.cells && typeof row.cells === "object" ? row.cells : {};
    const normalizedCells = {};
    for (const [columnId, value] of Object.entries(cells)) {
      if (columnIds.has(columnId)) normalizedCells[columnId] = value;
    }
    return {
      id: row.id || createId("row"),
      createdAt: row.createdAt || timestamp,
      updatedAt: row.updatedAt || timestamp,
      cells: normalizedCells
    };
  });

  return project;
}

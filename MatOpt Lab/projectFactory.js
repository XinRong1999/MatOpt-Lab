
const EXAMPLE_PROJECT_KEY = "conductivity-example-v1";
const EXAMPLE_DATA_NOTE = "This is synthetic example data for software testing only.";
const EXAMPLE_FEATURE_COLUMNS = [
  "Composition_A_wt",
  "Composition_B_wt",
  "Additive_wt",
  "Sintering_Temperature_C",
  "Holding_Time_h",
  "Measurement_Temperature_C",
  "Relative_Density_percent"
];
const EXAMPLE_TARGET_COLUMN = "Conductivity_S_cm";
const EXAMPLE_INSIGHT_COLUMNS = [
  "Composition_A_wt",
  "Composition_B_wt",
  "Additive_wt",
  "Sintering_Temperature_C",
  "Measurement_Temperature_C",
  "Relative_Density_percent",
  "Conductivity_S_cm"
];

function column(name, overrides = {}) {
  return {
    id: overrides.id || createId("col"),
    name,
    type: overrides.type || "text",
    unit: overrides.unit || "",
    role: overrides.role || "feature",
    required: Boolean(overrides.required),
    options: Array.isArray(overrides.options) ? overrides.options : [],
    description: overrides.description || ""
  };
}

function createColumn(name, overrides = {}) {
  return column(name, overrides);
}

function createEmptyProject(projectName, options = {}) {
  const timestamp = nowIso();
  return {
    fileType: PROJECT_FILE_TYPE,
    version: FILE_VERSION,
    projectId: createId("project"),
    projectName,
    createdAt: timestamp,
    updatedAt: timestamp,
    language: options.language || "",
    columns: [],
    rows: [],
    plotSettings: [],
    mlSettings: {},
    predictionSettings: {},
    recommendationSettings: {},
    recommendationResults: null,
    recommendationTables: [],
    trainedModels: []
  };
}

function exampleNoise(seed) {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function roundNumber(value, digits = 3) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function createExampleRows(columns, note) {
  const columnByName = new Map(columns.map((item) => [item.name, item]));
  const temperatures = [600, 700, 800, 900];
  const additives = [0.0, 0.2, 0.4, 0.6, 0.8, 1.0];
  const rows = [];
  let rowIndex = 0;

  for (let sampleIndex = 0; sampleIndex < 12; sampleIndex += 1) {
    const additive = additives[sampleIndex % additives.length];
    const compositionA = roundNumber(62 + (sampleIndex % 4 - 1.5) * 1.6 - additive * 0.35, 2);
    const compositionB = roundNumber(34 + (sampleIndex % 3 - 1) * 1.15 + additive * 0.2, 2);
    const sinteringTemperature = 1325 + (sampleIndex % 5) * 25;
    const holdingTime = 2 + (sampleIndex % 4);
    const densityBase = 91.2 + (sampleIndex % 6) * 1.05 + Math.max(0, 0.6 - Math.abs(additive - 0.5)) * 2.2;

    for (const temperature of temperatures) {
      const noise = (exampleNoise(rowIndex + 1) - 0.5) * 0.08;
      const tempFactor = 0.014 * Math.exp((temperature - 600) / 128);
      const additiveFactor = 1.16 - 0.82 * (additive - 0.5) ** 2;
      const density = roundNumber(densityBase + (exampleNoise(rowIndex + 100) - 0.5) * 1.1, 2);
      const densityFactor = 0.88 + (density - 90) * 0.026;
      const compositionFactor = 1 + (compositionA - 62) * 0.006 - (compositionB - 34) * 0.003;
      const sinteringFactor = 1 + (sinteringTemperature - 1375) * 0.00055 + (holdingTime - 3.5) * 0.012;
      const conductivity = roundNumber(tempFactor * additiveFactor * densityFactor * compositionFactor * sinteringFactor * (1 + noise), 4);
      const sampleName = `EX-${String(sampleIndex + 1).padStart(2, "0")}-${temperature}`;
      const cells = {};

      cells[columnByName.get("Sample").id] = sampleName;
      cells[columnByName.get("Composition_A_wt").id] = compositionA;
      cells[columnByName.get("Composition_B_wt").id] = compositionB;
      cells[columnByName.get("Additive_wt").id] = additive;
      cells[columnByName.get("Sintering_Temperature_C").id] = sinteringTemperature;
      cells[columnByName.get("Holding_Time_h").id] = holdingTime;
      cells[columnByName.get("Measurement_Temperature_C").id] = temperature;
      cells[columnByName.get("Relative_Density_percent").id] = density;
      cells[columnByName.get("Conductivity_S_cm").id] = conductivity;
      cells[columnByName.get("Notes").id] = note;

      rows.push({
        id: `row_example_${sampleIndex + 1}_${temperature}`,
        createdAt: "",
        updatedAt: "",
        cells
      });
      rowIndex += 1;
    }
  }

  return rows;
}

function createExampleProject(projectName, options = {}) {
  const timestamp = nowIso();
  const note = options.note || EXAMPLE_DATA_NOTE;
  const columns = [
    createColumn("Sample", { id: "col_sample", type: "text", role: "metadata" }),
    createColumn("Composition_A_wt", { id: "col_composition_a_wt", type: "number", unit: "wt%", role: "feature" }),
    createColumn("Composition_B_wt", { id: "col_composition_b_wt", type: "number", unit: "wt%", role: "feature" }),
    createColumn("Additive_wt", { id: "col_additive_wt", type: "number", unit: "wt%", role: "feature" }),
    createColumn("Sintering_Temperature_C", { id: "col_sintering_temperature_c", type: "number", unit: "°C", role: "feature" }),
    createColumn("Holding_Time_h", { id: "col_holding_time_h", type: "number", unit: "h", role: "feature" }),
    createColumn("Measurement_Temperature_C", { id: "col_measurement_temperature_c", type: "number", unit: "°C", role: "feature" }),
    createColumn("Relative_Density_percent", { id: "col_relative_density_percent", type: "number", unit: "%", role: "feature" }),
    createColumn("Conductivity_S_cm", { id: "col_conductivity_s_cm", type: "number", unit: "S/cm", role: "target" }),
    createColumn("Notes", { id: "col_notes", type: "text", role: "metadata" })
  ];
  const rows = createExampleRows(columns, note).map((row) => ({
    ...row,
    createdAt: timestamp,
    updatedAt: timestamp
  }));

  return {
    fileType: PROJECT_FILE_TYPE,
    version: FILE_VERSION,
    projectId: createId("project"),
    projectName,
    createdAt: timestamp,
    updatedAt: timestamp,
    language: options.language || "",
    exampleProjectKey: EXAMPLE_PROJECT_KEY,
    notes: note,
    columns,
    rows,
    plotSettings: [
      {
        id: "plot_conductivity_temperature",
        title: "Conductivity vs Measurement Temperature",
        xColumn: "Measurement_Temperature_C",
        yColumn: "Conductivity_S_cm",
        groupColumn: "Additive_wt"
      },
      {
        id: "plot_additive_conductivity",
        title: "Additive Content vs Conductivity",
        xColumn: "Additive_wt",
        yColumn: "Conductivity_S_cm",
        groupColumn: "Measurement_Temperature_C"
      },
      {
        id: "plot_density_conductivity",
        title: "Relative Density vs Conductivity",
        xColumn: "Relative_Density_percent",
        yColumn: "Conductivity_S_cm",
        groupColumn: ""
      }
    ],
    insightMapSettings: {
      variables: [...EXAMPLE_INSIGHT_COLUMNS],
      colorVariable: "Conductivity_S_cm",
      showCategoryVariables: false
    },
    mlSettings: {
      task: "regression",
      features: [...EXAMPLE_FEATURE_COLUMNS],
      target: EXAMPLE_TARGET_COLUMN,
      model: "gaussianProcessRegression",
      trainTestSplit: 0.8,
      standardize: true,
      advanced: false,
      gprLengthScale: 1,
      gprSignalVariance: 1,
      gprNoiseVariance: 1e-6,
      gprJitter: 1e-8,
      gprMode: "optimized",
      gprOptimizationIterations: 50,
      gprOptimizationSeed: "MatOptLab-GPR",
      gprStandardizeTarget: true
    },
    predictionSettings: {},
    recommendationSettings: {
      target: EXAMPLE_TARGET_COLUMN,
      direction: "highToLow",
      topN: 100,
      topNMode: "100",
      generationMethod: "grid",
      sampleCount: 1000,
      randomSeed: "MatOptLab",
      maxCandidates: 10000,
      numericPrecision: "4",
      recommendationMode: "best",
      beta: 1,
      advanced: false,
      featureRanges: [],
      constraint: {
        enabled: false,
        columns: [],
        targetSum: 100,
        tolerance: 0.05
      }
    },
    trainedModels: []
  };
}

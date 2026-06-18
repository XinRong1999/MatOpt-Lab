const LANGUAGE_STORAGE_KEY = "scidataml-language";
const languages = [
  { code: "en", label: "English", locale: "en-US", htmlLang: "en" },
  { code: "zh", label: "中文", locale: "zh-CN", htmlLang: "zh-Hans" },
  { code: "ja", label: "日本語", locale: "ja-JP", htmlLang: "ja" }
];

const translations = {
  en: {
    app: {
      title: "MatOpt Lab",
      eyebrow: "Browser-based materials data analysis and machine-learning recommendation tool",
      description: "A browser-based materials data analysis and machine-learning recommendation tool."
    },
    language: { label: "Language" },
    nav: {
      dashboard: "Dashboard",
      settings: "Project Settings",
      columns: "Columns",
      data: "Data",
      plots: "Plots",
      ml: "Machine Learning",
      prediction: "Prediction",
      recommendation: "Recommendation",
      backup: "Export / Backup",
      backToDashboard: "Back to Dashboard"
    },
    status: {
      noProjectOpen: "No project open",
      projectOpen: "Project: {name}",
      saved: "Saved",
      unsaved: "Unsaved",
      saving: "Saving...",
      saveFailed: "Save failed"
    },
    dashboard: {
      title: "Dashboard",
      savedProjects: "{count} saved project(s) in this browser",
      actionsTitle: "Project actions",
      createProject: "Create Project",
      importProject: "Import Project File",
      loadExample: "Load Example Project",
      importBackup: "Import All Projects Backup",
      exportBackup: "Export All Projects Backup",
      projectsTitle: "Saved Projects",
      emptyProjects: "No projects yet. Create a project or import a project file.",
      storageWarning: "Browser storage may be cleared. Export important projects regularly."
    },
    columnsPage: {
      summary: "{count} column(s) defined",
      addTitle: "Add Column",
      name: "Column name",
      type: "Data type",
      unit: "Unit",
      role: "Role",
      required: "Required",
      optional: "Optional",
      requiredOption: "Required",
      options: "Category options",
      optionsPlaceholder: "One option per line",
      description: "Description",
      descriptionPlaceholder: "Optional column note",
      add: "Add Column",
      definitions: "Column Definitions",
      actions: "Actions",
      duplicateName: "Duplicate name",
      up: "Up",
      down: "Down",
      noColumns: "No columns yet. Add your first column to define the dataset.",
      nameRequired: "Column name is required.",
      exists: "A column with that name already exists.",
      deleteConfirm: "Delete column \"{name}\"? This also removes its cell values."
    },
    dataPage: {
      summary: "{rows} row(s) and {columns} column(s)",
      addRow: "Add Data Row",
      duplicateSelected: "Duplicate Selected",
      deleteSelected: "Delete Selected",
      search: "Search table",
      exportCsv: "Export CSV",
      importCsv: "Import CSV",
      selectAll: "Select all visible rows",
      selectRow: "Select row",
      noRows: "No data rows yet. Add your first data row.",
      noRowsMatch: "No rows match the current search.",
      noColumns: "Please define columns before adding data.",
      selectOne: "Select at least one row to duplicate.",
      deleteRowsConfirm: "Delete {count} selected row(s)?",
      csvImported: "CSV imported.",
      csvImportFailed: "CSV import failed."
    },
    plotsPage: {
      subtitle: "Suggested plot presets",
      empty: "No plot settings are saved for this project.",
      plotPresets: "Plot Presets",
      insightMap: "Insight Map",
      insightTitle: "MatOpt Lab Insight Map",
      insightDescription: "Explore multiple variables together in one interactive scientific overview.",
      selectVariables: "Select variables",
      colorBy: "Color by",
      showCategoryVariables: "Show category variables",
      resetInsight: "Reset Insight Map",
      rowsShown: "{shown} / {total} rows shown",
      selectedRow: "Selected row",
      noSelectedRow: "Click a line to inspect that row.",
      noProject: "Please open or create a project first.",
      noColumnsInsight: "Please define columns before creating an Insight Map.",
      noRowsInsight: "Please add data rows before creating an Insight Map.",
      noInsightVariables: "Select at least two variables to draw the Insight Map.",
      moveUp: "Move up",
      moveDown: "Move down",
      colorLegend: "Color legend",
      xAxis: "X-axis",
      yAxis: "Y-axis",
      group: "Group/color",
      noRenderableData: "This plot does not have enough numeric data.",
      gprPredicted: "GPR predicted value",
      gprUncertainty: "GPR uncertainty",
      gprResidual: "GPR residual"
    },
    predictionPage: {
      subtitle: "No prediction form available",
      empty: "No trained model is available for predictions.",
      inputs: "Prediction Inputs",
      predict: "Predict",
      result: "Predicted {target}: {value}",
      predictedValue: "Predicted value: {value}",
      uncertainty: "Uncertainty: ±{value}",
      model: "Model trained {date}"
    },
    project: {
      createdDate: "Created date",
      lastModifiedDate: "Last modified date",
      columns: "Columns",
      rows: "Rows",
      open: "Open",
      rename: "Rename",
      duplicate: "Duplicate",
      export: "Export",
      delete: "Delete",
      summary: "Project Summary",
      fileFormat: "File format",
      dataSafety: "Data Safety",
      localOnly: "Data is stored locally in this browser. No login is required and no data is uploaded by this static app.",
      close: "Close Project",
      saveNow: "Save",
      clearRows: "Clear All Project Data",
      resetColumns: "Reset Columns"
    },
    modal: {
      title: "Create Project",
      name: "Project name",
      namePlaceholder: "My Project",
      create: "Create",
      cancel: "Cancel"
    },
    example: {
      projectName: "Example Conductivity Dataset",
      note: "This is synthetic example data for software testing only.",
      existsTitle: "Example project already exists",
      existsMessage: "Choose how to load the example project.",
      openExisting: "Open existing example",
      createCopy: "Create new copy",
      cancel: "Cancel",
      loaded: "Example project loaded."
    },
    columnType: {
      number: "Number",
      text: "Text",
      category: "Category",
      boolean: "Boolean",
      date: "Date"
    },
    columnRole: {
      feature: "Feature",
      target: "Target",
      metadata: "Metadata",
      ignored: "Ignored"
    },
    backup: {
      title: "Export / Backup",
      exportCurrent: "Export Current Project",
      importProject: "Import Project",
      exportCsv: "Export CSV",
      importCsv: "Import CSV",
      exportAll: "Export All Projects Backup",
      importAll: "Import All Projects Backup"
    },
    ml: {
      noModel: "No model trained",
      empty: "No machine-learning settings are saved for this project.",
      explanation: "Machine-learning algorithms are general. The same regression or classification algorithms can be used for conductivity, hardness, density, impedance parameters, or other experimental targets. What changes is the selected feature columns, target column, task type, and data quality.",
      task: "Task",
      regression: "Regression",
      features: "Features",
      target: "Target",
      model: "Model",
      linearRegression: "Linear Regression",
      gaussianProcessRegression: "Gaussian Process Regression",
      trainTestSplit: "Train/test split",
      standardize: "Standardize numeric features",
      trainModel: "Train Model",
      metrics: "Regression metrics",
      r2: "R²",
      mae: "MAE",
      rmse: "RMSE",
      averageUncertainty: "Average prediction uncertainty",
      rowsUsed: "{count} usable row(s)",
      predictedVsExperimental: "Predicted vs Experimental",
      residualPlot: "Residual Plot",
      notEnoughData: "Select at least one feature, one target, and enough complete numeric rows.",
      actual: "Experimental",
      predicted: "Predicted",
      residual: "Residual",
      gprShortLabel: "GPR",
      gprExplanation: "Gaussian Process Regression is suitable for small scientific and materials datasets. It can provide both predicted values and uncertainty estimates, which are useful for experimental optimization.",
      gprMaterialsNote: "GPR is often useful for materials optimization because it works well with small datasets and provides uncertainty. However, results still depend on data quality, feature selection, and experimental noise.",
      gprSmallDatasetWarning: "The dataset is very small. GPR can still run, but the prediction uncertainty may be large.",
      gprLargeDatasetWarning: "GPR can become slow for larger datasets. Consider using Random Forest or Gradient Boosting if training is slow.",
      gprUnstable: "GPR training failed because the kernel matrix was unstable. Try increasing the noise variance or reducing highly duplicated data.",
      advanced: "Advanced mode",
      gprLengthScale: "Length scale",
      gprSignalVariance: "Signal variance",
      gprNoiseVariance: "Noise variance",
      gprJitter: "Jitter",
      gprTrainingMode: "GPR training mode",
      gprMode_fast: "Fast GPR",
      gprMode_optimized: "Optimized GPR",
      gprOptimizationIterations: "Optimization iterations",
      gprOptimizationSeed: "Optimization seed",
      gprStandardizeTarget: "Standardize target values",
      gprTraining: "Training GPR...",
      gprIteration: "Iteration {current} / {total}",
      gprCurrentBestRmse: "Current best validation RMSE",
      gprBestLengthScale: "Best length_scale",
      gprBestSignalVariance: "Best signal_variance",
      gprBestNoiseVariance: "Best noise_variance",
      gprTrainingCompleted: "GPR training completed",
      gprBestValidationRmse: "Best validation RMSE",
      gprFastCompleted: "Fast GPR completed with default kernel parameters.",
      gprIterationExplanation: "GPR does not use neural-network epochs. The iterations shown here optimize kernel hyperparameters."
    },
    recommendation: {
      explanation: "This page uses the trained model to predict target values for new candidate conditions generated within your selected feature ranges. It does not simply plot the original data.",
      modelBasedNotice: "Recommendations are generated from model-predicted candidate conditions, not directly from the original experimental rows.",
      noModel: "Please train a regression model before generating recommendations.",
      target: "Target column",
      rankingDirection: "Ranking direction",
      highToLow: "High to low",
      lowToHigh: "Low to high",
      topN: "Number of recommendations",
      custom: "Custom",
      customTopN: "Custom number",
      generationMethod: "Candidate generation method",
      grid: "Grid from ranges",
      random: "Random sample",
      sampleCount: "Random sample count",
      randomSeed: "Random seed",
      maxCandidates: "Maximum candidate limit",
      candidateGeneration: "Candidate generation",
      features: "Feature ranges and fixed values",
      featureRangeHelp: "All model features are initialized from training-data ranges or observed values. Remove a row only when you want that feature fixed at its training mean.",
      addFeatureRange: "Restore feature range",
      noFeatureRanges: "All feature rows were removed. Restore a feature range to search it again.",
      defaultFixedFeatures: "Default fixed features",
      defaultFixed: "default",
      feature: "Feature",
      mode: "Mode",
      fixed: "Fixed value",
      range: "Range",
      observed: "Observed values",
      fixedValue: "Fixed value",
      min: "Min",
      max: "Max",
      step: "Step",
      enableConstraint: "Composition sum constraint",
      compositionColumns: "Composition columns",
      targetSum: "Target sum",
      tolerance: "Tolerance",
      advanced: "Advanced mode",
      recommendationMode: "Recommendation mode",
      best: "Best predicted value",
      lowUncertainty: "Low uncertainty",
      exploration: "Exploration, high uncertainty",
      balanced: "Balanced score",
      beta: "Beta",
      numericPrecision: "Numeric precision",
      precision_2: "2 decimals",
      precision_4: "4 decimals",
      precision_6: "6 decimals",
      precision_scientific: "Scientific notation",
      estimatedCount: "Estimated candidate count: {count}",
      estimatedBeforeConstraints: "Estimated candidates before constraints: {count}",
      validAfterConstraints: "Valid candidates after constraints: {count}",
      fullGridTooLargeRandom: "The full grid is too large. Random sampling will be used.",
      generate: "Generate Recommendations",
      tooManyCandidates: "Too many candidate conditions. Please increase step size or reduce the selected ranges.",
      tooManyCandidatesDetailed: "Too many candidates. Increase step size, narrow the range, or use random sampling.",
      noFeatureSettings: "Please set at least one feature range or fixed value.",
      noCandidates: "No candidate conditions matched the selected ranges and constraints.",
      constraintNoCandidates: "No candidates satisfy the composition constraint. Please check whether the selected composition columns, ranges, and target sum are compatible.",
      possibleSumRange: "Possible sum range",
      constraintOutOfRange: "The target sum is outside the possible range for the selected composition columns and feature ranges.",
      to: "to",
      unsupportedModel: "This trained model can only recommend numeric feature conditions.",
      generated: "Generated {count} recommendation(s).",
      results: "Recommended candidates",
      generatedSummary: "Showing {count} ranked candidate(s) from {total} generated condition(s) for {target}.",
      noResults: "Generate recommendations to see model-ranked candidate conditions.",
      exportCsv: "Export recommendations as CSV",
      saveTable: "Save recommendations as new data table",
      createProject: "Create new project from recommendations",
      copyTop: "Copy selected candidate",
      addToPrediction: "Add selected candidate to prediction page",
      filter: "Filter recommendations",
      selectCandidate: "Select",
      rank: "Rank",
      predictedTarget: "Predicted {target}",
      uncertainty: "Uncertainty",
      lowerBound: "Lower bound",
      upperBound: "Upper bound",
      score: "Score",
      rankingPlot: "Predicted target ranking",
      candidateInsightMap: "Candidate Insight Map",
      candidateInsightDescription: "Model-generated recommended candidates only, separate from the raw-data Insight Map.",
      savedTable: "Recommendations saved as a project data table.",
      copied: "Candidate copied.",
      copyFailed: "Could not copy candidate.",
      addedToPrediction: "Candidate added to the Prediction page.",
      projectCreated: "Recommendation project created."
    },
    confirm: {
      deleteProject: "Delete this project? This action cannot be undone unless you exported a backup.",
      clearRows: "Clear all rows in this project?",
      resetColumns: "Reset all columns? Existing cell values will be removed."
    },
    message: {
      projectCreated: "Project created.",
      projectRenamed: "Project renamed.",
      projectDeleted: "Project deleted.",
      projectImported: "Project imported.",
      csvImported: "CSV imported.",
      backupImported: "Imported {count} project(s).",
      duplicated: "Duplicated \"{name}\"."
    },
    errors: {
      storageInit: "Could not initialize browser storage.",
      storageTitle: "Browser Storage Error",
      storageFallback: "IndexedDB could not be opened.",
      projectRequired: "Please open or create a project first.",
      createProject: "Could not create project.",
      projectAction: "Project action failed.",
      importFailed: "Import failed.",
      backupImportFailed: "Backup import failed.",
      csvImportFailed: "CSV import failed.",
      renderFailed: "The current view could not be rendered."
    }
  },
  zh: {
    app: {
      title: "MatOpt Lab",
      eyebrow: "材料数据机器学习与候选条件推荐工具",
      description: "材料数据机器学习与候选条件推荐工具。"
    },
    language: { label: "语言" },
    nav: {
      dashboard: "仪表盘",
      settings: "项目设置",
      columns: "列",
      data: "数据",
      plots: "绘图",
      ml: "机器学习",
      prediction: "预测",
      recommendation: "推荐",
      backup: "导出 / 备份",
      backToDashboard: "返回仪表盘"
    },
    status: {
      noProjectOpen: "未打开项目",
      projectOpen: "项目：{name}",
      saved: "已保存",
      unsaved: "未保存",
      saving: "正在保存...",
      saveFailed: "保存失败"
    },
    dashboard: {
      title: "仪表盘",
      savedProjects: "此浏览器中有 {count} 个已保存项目",
      actionsTitle: "项目操作",
      createProject: "创建项目",
      importProject: "导入项目文件",
      loadExample: "加载示例项目",
      importBackup: "导入所有项目备份",
      exportBackup: "导出所有项目备份",
      projectsTitle: "已保存项目",
      emptyProjects: "还没有项目。请创建项目或导入项目文件。",
      storageWarning: "浏览器存储可能会被清除。请定期导出重要项目。"
    },
    columnsPage: {
      summary: "已定义 {count} 列",
      addTitle: "添加列",
      name: "列名",
      type: "数据类型",
      unit: "单位",
      role: "角色",
      required: "必填",
      optional: "可选",
      requiredOption: "必填",
      options: "分类选项",
      optionsPlaceholder: "每行一个选项",
      description: "描述",
      descriptionPlaceholder: "可选列说明",
      add: "添加列",
      definitions: "列定义",
      actions: "操作",
      duplicateName: "重复名称",
      up: "上移",
      down: "下移",
      noColumns: "还没有列。请添加第一列来定义数据集。",
      nameRequired: "列名为必填项。",
      exists: "已存在同名列。",
      deleteConfirm: "删除列“{name}”？这也会删除对应单元格值。"
    },
    dataPage: {
      summary: "{rows} 行，{columns} 列",
      addRow: "添加数据行",
      duplicateSelected: "复制所选",
      deleteSelected: "删除所选",
      search: "搜索表格",
      exportCsv: "导出 CSV",
      importCsv: "导入 CSV",
      selectAll: "选择所有可见行",
      selectRow: "选择行",
      noRows: "还没有数据行。请添加第一行数据。",
      noRowsMatch: "没有行匹配当前搜索。",
      noColumns: "请先定义列，然后再添加数据。",
      selectOne: "请至少选择一行进行复制。",
      deleteRowsConfirm: "删除所选 {count} 行？",
      csvImported: "CSV 已导入。",
      csvImportFailed: "CSV 导入失败。"
    },
    plotsPage: {
      subtitle: "推荐绘图预设",
      empty: "此项目还没有保存绘图设置。",
      plotPresets: "绘图预设",
      insightMap: "洞察图",
      insightTitle: "MatOpt Lab 洞察图",
      insightDescription: "在一个交互式科学总览中同时探索多个变量。",
      selectVariables: "选择变量",
      colorBy: "按变量着色",
      showCategoryVariables: "显示分类变量",
      resetInsight: "重置洞察图",
      rowsShown: "已显示 {shown} / {total} 行",
      selectedRow: "已选行",
      noSelectedRow: "点击一条线以查看该行。",
      noProject: "请先打开或创建一个项目。",
      noColumnsInsight: "请先定义列，然后再创建洞察图。",
      noRowsInsight: "请先添加数据行，然后再创建洞察图。",
      noInsightVariables: "请至少选择两个变量来绘制洞察图。",
      moveUp: "上移",
      moveDown: "下移",
      colorLegend: "颜色图例",
      xAxis: "X 轴",
      yAxis: "Y 轴",
      group: "分组/颜色",
      noRenderableData: "此图没有足够的数值数据。",
      gprPredicted: "GPR 预测值",
      gprUncertainty: "GPR 不确定性",
      gprResidual: "GPR 残差"
    },
    predictionPage: {
      subtitle: "暂无预测表单",
      empty: "没有可用于预测的已训练模型。",
      inputs: "预测输入",
      predict: "预测",
      result: "预测 {target}：{value}",
      predictedValue: "预测值：{value}",
      uncertainty: "不确定性：±{value}",
      model: "模型训练时间：{date}"
    },
    project: {
      createdDate: "创建日期",
      lastModifiedDate: "最后修改日期",
      columns: "列",
      rows: "行",
      open: "打开",
      rename: "重命名",
      duplicate: "复制",
      export: "导出",
      delete: "删除",
      summary: "项目摘要",
      fileFormat: "文件格式",
      dataSafety: "数据安全",
      localOnly: "数据保存在此浏览器本地。此静态应用不需要登录，也不会上传数据。",
      close: "关闭项目",
      saveNow: "保存",
      clearRows: "清空所有项目数据",
      resetColumns: "重置列"
    },
    modal: {
      title: "创建项目",
      name: "项目名称",
      namePlaceholder: "我的项目",
      create: "创建",
      cancel: "取消"
    },
    example: {
      projectName: "示例电导率数据集",
      note: "这是仅用于软件测试的合成示例数据。",
      existsTitle: "示例项目已存在",
      existsMessage: "请选择如何加载示例项目。",
      openExisting: "打开已有示例",
      createCopy: "创建新副本",
      cancel: "取消",
      loaded: "示例项目已加载。"
    },
    columnType: {
      number: "数字",
      text: "文本",
      category: "分类",
      boolean: "布尔值",
      date: "日期"
    },
    columnRole: {
      feature: "特征",
      target: "目标",
      metadata: "元数据",
      ignored: "忽略"
    },
    backup: {
      title: "导出 / 备份",
      exportCurrent: "导出当前项目",
      importProject: "导入项目",
      exportCsv: "导出 CSV",
      importCsv: "导入 CSV",
      exportAll: "导出所有项目备份",
      importAll: "导入所有项目备份"
    },
    ml: {
      noModel: "尚未训练模型",
      empty: "此项目还没有保存机器学习设置。",
      explanation: "机器学习算法本身是通用的。同样的回归或分类算法可以用于电导率、硬度、密度、阻抗参数或其他实验目标。真正变化的是输入特征、预测目标、任务类型和数据质量。",
      task: "任务",
      regression: "回归",
      features: "特征",
      target: "目标",
      model: "模型",
      linearRegression: "线性回归",
      gaussianProcessRegression: "高斯过程回归",
      trainTestSplit: "训练/测试划分",
      standardize: "标准化数值特征",
      trainModel: "训练模型",
      metrics: "回归指标",
      r2: "R²",
      mae: "MAE",
      rmse: "RMSE",
      averageUncertainty: "平均预测不确定性",
      rowsUsed: "{count} 行可用数据",
      predictedVsExperimental: "预测值 vs 实验值",
      residualPlot: "残差图",
      notEnoughData: "请选择至少一个特征、一个目标，并提供足够的完整数值行。",
      actual: "实验值",
      predicted: "预测值",
      residual: "残差",
      gprShortLabel: "GPR",
      gprExplanation: "高斯过程回归适合小型科研和材料实验数据。它不仅可以给出预测值，还可以给出预测不确定性，适合用于实验优化。",
      gprMaterialsNote: "高斯过程回归常用于材料优化，因为它适合小数据，并能给出不确定性。但结果仍然取决于数据质量、特征选择和实验误差。",
      gprSmallDatasetWarning: "当前数据量非常少。高斯过程回归仍然可以运行，但预测不确定性可能较大。",
      gprLargeDatasetWarning: "高斯过程回归在较大数据集上可能变慢。如果训练过慢，可以考虑使用随机森林或梯度提升模型。",
      gprUnstable: "高斯过程回归训练失败，因为核矩阵不稳定。请尝试增大噪声方差，或减少高度重复的数据。",
      advanced: "高级模式",
      gprLengthScale: "长度尺度",
      gprSignalVariance: "信号方差",
      gprNoiseVariance: "噪声方差",
      gprJitter: "Jitter",
      gprTrainingMode: "GPR 训练模式",
      gprMode_fast: "快速 GPR",
      gprMode_optimized: "优化 GPR",
      gprOptimizationIterations: "优化迭代次数",
      gprOptimizationSeed: "优化随机种子",
      gprStandardizeTarget: "标准化目标值",
      gprTraining: "正在训练高斯过程回归...",
      gprIteration: "迭代 {current} / {total}",
      gprCurrentBestRmse: "当前最佳验证 RMSE",
      gprBestLengthScale: "最佳 length_scale",
      gprBestSignalVariance: "最佳 signal_variance",
      gprBestNoiseVariance: "最佳 noise_variance",
      gprTrainingCompleted: "GPR 训练完成",
      gprBestValidationRmse: "最佳验证 RMSE",
      gprFastCompleted: "快速 GPR 已使用默认核参数完成。",
      gprIterationExplanation: "高斯过程回归不使用神经网络式的 epoch。这里显示的迭代次数用于优化核函数超参数。"
    },
    recommendation: {
      explanation: "此页面使用已训练模型，对你设定范围内生成的新候选条件进行预测。它不是单纯绘制原始数据。",
      modelBasedNotice: "推荐结果来自模型预测的新候选条件，不是直接从原始实验数据中挑选。",
      noModel: "请先训练回归模型，然后再生成推荐候选条件。",
      target: "目标列",
      rankingDirection: "排序方向",
      highToLow: "从高到低",
      lowToHigh: "从低到高",
      topN: "推荐数量",
      custom: "自定义",
      customTopN: "自定义数量",
      generationMethod: "候选生成方法",
      grid: "按范围网格生成",
      random: "随机采样",
      sampleCount: "随机采样数量",
      randomSeed: "随机种子",
      maxCandidates: "最大候选数量",
      candidateGeneration: "候选生成",
      features: "特征范围和固定值",
      featureRangeHelp: "所有模型特征会根据训练数据范围或已有取值自动初始化。只有希望将某个特征固定为训练均值时，才删除该行。",
      addFeatureRange: "恢复特征范围",
      noFeatureRanges: "所有特征行都已删除。请恢复一个特征范围以再次搜索。",
      defaultFixedFeatures: "默认固定特征",
      defaultFixed: "默认",
      feature: "特征",
      mode: "模式",
      fixed: "固定值",
      range: "范围",
      observed: "已有取值",
      fixedValue: "固定值",
      min: "最小值",
      max: "最大值",
      step: "步长",
      enableConstraint: "成分总和约束",
      compositionColumns: "成分列",
      targetSum: "目标总和",
      tolerance: "容差",
      advanced: "高级模式",
      recommendationMode: "推荐模式",
      best: "预测值最优",
      lowUncertainty: "不确定性较低",
      exploration: "探索高不确定区域",
      balanced: "平衡预测值与不确定性",
      beta: "Beta",
      numericPrecision: "数值精度",
      precision_2: "2 位小数",
      precision_4: "4 位小数",
      precision_6: "6 位小数",
      precision_scientific: "科学计数法",
      estimatedCount: "预计候选数量：{count}",
      estimatedBeforeConstraints: "约束前预计候选数量：{count}",
      validAfterConstraints: "约束后有效候选数量：{count}",
      fullGridTooLargeRandom: "完整网格过大，将使用随机采样。",
      generate: "生成推荐",
      tooManyCandidates: "候选条件过多。请增大步长或缩小选择范围。",
      tooManyCandidatesDetailed: "候选数量过多。请增大步长、缩小范围，或使用随机采样。",
      noFeatureSettings: "请至少设置一个特征范围或固定值。",
      noCandidates: "没有候选条件符合所选范围和约束。",
      constraintNoCandidates: "没有候选条件符合成分总和约束。请检查所选成分列、范围和目标总和是否兼容。",
      possibleSumRange: "可能的总和范围",
      constraintOutOfRange: "目标总和超出了所选成分列和特征范围的可能范围。",
      to: "到",
      unsupportedModel: "此已训练模型只能推荐数值特征条件。",
      generated: "已生成 {count} 条推荐。",
      results: "推荐候选条件",
      generatedSummary: "针对 {target}，从 {total} 个生成条件中显示 {count} 个排序候选。",
      noResults: "生成推荐后，将显示由模型排序的候选条件。",
      exportCsv: "导出推荐 CSV",
      saveTable: "保存推荐为新数据表",
      createProject: "从推荐创建新项目",
      copyTop: "复制所选候选",
      addToPrediction: "添加所选候选到预测页面",
      filter: "筛选推荐",
      selectCandidate: "选择",
      rank: "排名",
      predictedTarget: "预测 {target}",
      uncertainty: "不确定性",
      lowerBound: "下界",
      upperBound: "上界",
      score: "得分",
      rankingPlot: "预测目标排序图",
      candidateInsightMap: "候选洞察图",
      candidateInsightDescription: "仅显示模型生成的推荐候选，与原始数据洞察图分开。",
      savedTable: "推荐已保存为项目数据表。",
      copied: "候选已复制。",
      copyFailed: "无法复制候选。",
      addedToPrediction: "候选已添加到预测页面。",
      projectCreated: "推荐项目已创建。"
    },
    confirm: {
      deleteProject: "确定要删除这个项目吗？如果没有导出备份，此操作无法恢复。",
      clearRows: "确定要清空此项目的所有行吗？",
      resetColumns: "确定要重置所有列吗？现有单元格数据也会被删除。"
    },
    message: {
      projectCreated: "项目已创建。",
      projectRenamed: "项目已重命名。",
      projectDeleted: "项目已删除。",
      projectImported: "项目已导入。",
      csvImported: "CSV 已导入。",
      backupImported: "已导入 {count} 个项目。",
      duplicated: "已复制“{name}”。"
    },
    errors: {
      storageInit: "无法初始化浏览器存储。",
      storageTitle: "浏览器存储错误",
      storageFallback: "无法打开 IndexedDB。",
      projectRequired: "请先打开或创建一个项目。",
      createProject: "无法创建项目。",
      projectAction: "项目操作失败。",
      importFailed: "导入失败。",
      backupImportFailed: "备份导入失败。",
      csvImportFailed: "CSV 导入失败。",
      renderFailed: "当前视图无法渲染。"
    }
  },
  ja: {
    app: {
      title: "MatOpt Lab",
      eyebrow: "材料データ機械学習・候補条件推薦ツール",
      description: "材料データ機械学習・候補条件推薦ツール。"
    },
    language: { label: "言語" },
    nav: {
      dashboard: "ダッシュボード",
      settings: "プロジェクト設定",
      columns: "列",
      data: "データ",
      plots: "グラフ",
      ml: "機械学習",
      prediction: "予測",
      recommendation: "推薦",
      backup: "エクスポート / バックアップ",
      backToDashboard: "ダッシュボードに戻る"
    },
    status: {
      noProjectOpen: "プロジェクト未選択",
      projectOpen: "プロジェクト：{name}",
      saved: "保存済み",
      unsaved: "未保存",
      saving: "保存中...",
      saveFailed: "保存失敗"
    },
    dashboard: {
      title: "ダッシュボード",
      savedProjects: "このブラウザに {count} 件の保存済みプロジェクト",
      actionsTitle: "プロジェクト操作",
      createProject: "プロジェクト作成",
      importProject: "プロジェクトファイルをインポート",
      loadExample: "サンプルプロジェクトを読み込む",
      importBackup: "すべてのプロジェクトバックアップをインポート",
      exportBackup: "すべてのプロジェクトバックアップをエクスポート",
      projectsTitle: "保存済みプロジェクト",
      emptyProjects: "まだプロジェクトがありません。プロジェクトを作成するか、プロジェクトファイルをインポートしてください。",
      storageWarning: "ブラウザストレージは消去される場合があります。重要なプロジェクトは定期的にエクスポートしてください。"
    },
    columnsPage: {
      summary: "{count} 列が定義済み",
      addTitle: "列を追加",
      name: "列名",
      type: "データ型",
      unit: "単位",
      role: "役割",
      required: "必須",
      optional: "任意",
      requiredOption: "必須",
      options: "カテゴリ選択肢",
      optionsPlaceholder: "1 行に 1 つの選択肢",
      description: "説明",
      descriptionPlaceholder: "任意の列メモ",
      add: "列を追加",
      definitions: "列定義",
      actions: "操作",
      duplicateName: "重複名",
      up: "上へ",
      down: "下へ",
      noColumns: "まだ列がありません。最初の列を追加してデータセットを定義してください。",
      nameRequired: "列名は必須です。",
      exists: "同じ名前の列が既に存在します。",
      deleteConfirm: "列「{name}」を削除しますか？対応するセル値も削除されます。"
    },
    dataPage: {
      summary: "{rows} 行、{columns} 列",
      addRow: "データ行を追加",
      duplicateSelected: "選択行を複製",
      deleteSelected: "選択行を削除",
      search: "テーブル検索",
      exportCsv: "CSV をエクスポート",
      importCsv: "CSV をインポート",
      selectAll: "表示中の行をすべて選択",
      selectRow: "行を選択",
      noRows: "まだデータ行がありません。最初のデータ行を追加してください。",
      noRowsMatch: "現在の検索に一致する行はありません。",
      noColumns: "先に列を定義してからデータを追加してください。",
      selectOne: "複製する行を少なくとも 1 つ選択してください。",
      deleteRowsConfirm: "選択した {count} 行を削除しますか？",
      csvImported: "CSV をインポートしました。",
      csvImportFailed: "CSV のインポートに失敗しました。"
    },
    plotsPage: {
      subtitle: "推奨グラフプリセット",
      empty: "このプロジェクトにはグラフ設定が保存されていません。",
      plotPresets: "グラフプリセット",
      insightMap: "インサイトマップ",
      insightTitle: "MatOpt Lab インサイトマップ",
      insightDescription: "複数の変数を 1 つのインタラクティブな科学的概要で確認します。",
      selectVariables: "変数を選択",
      colorBy: "色分け",
      showCategoryVariables: "カテゴリ変数を表示",
      resetInsight: "インサイトマップをリセット",
      rowsShown: "{shown} / {total} 行を表示",
      selectedRow: "選択行",
      noSelectedRow: "線をクリックして行を確認してください。",
      noProject: "先にプロジェクトを開くか作成してください。",
      noColumnsInsight: "インサイトマップを作成する前に列を定義してください。",
      noRowsInsight: "インサイトマップを作成する前にデータ行を追加してください。",
      noInsightVariables: "インサイトマップを描画するには 2 つ以上の変数を選択してください。",
      moveUp: "上へ移動",
      moveDown: "下へ移動",
      colorLegend: "色凡例",
      xAxis: "X 軸",
      yAxis: "Y 軸",
      group: "グループ/色",
      noRenderableData: "このグラフには十分な数値データがありません。",
      gprPredicted: "GPR 予測値",
      gprUncertainty: "GPR 不確実性",
      gprResidual: "GPR 残差"
    },
    predictionPage: {
      subtitle: "予測フォームはありません",
      empty: "予測に利用できる学習済みモデルはありません。",
      inputs: "予測入力",
      predict: "予測",
      result: "予測 {target}: {value}",
      predictedValue: "予測値：{value}",
      uncertainty: "不確実性：±{value}",
      model: "モデル学習日時：{date}"
    },
    project: {
      createdDate: "作成日",
      lastModifiedDate: "最終更新日",
      columns: "列",
      rows: "行",
      open: "開く",
      rename: "名前変更",
      duplicate: "複製",
      export: "エクスポート",
      delete: "削除",
      summary: "プロジェクト概要",
      fileFormat: "ファイル形式",
      dataSafety: "データ安全性",
      localOnly: "データはこのブラウザ内にローカル保存されます。この静的アプリはログイン不要で、データをアップロードしません。",
      close: "プロジェクトを閉じる",
      saveNow: "保存",
      clearRows: "すべてのプロジェクトデータを消去",
      resetColumns: "列をリセット"
    },
    modal: {
      title: "プロジェクト作成",
      name: "プロジェクト名",
      namePlaceholder: "マイプロジェクト",
      create: "作成",
      cancel: "キャンセル"
    },
    example: {
      projectName: "導電率サンプルデータセット",
      note: "これはソフトウェアテスト用の合成サンプルデータです。",
      existsTitle: "サンプルプロジェクトは既に存在します",
      existsMessage: "サンプルプロジェクトの読み込み方法を選択してください。",
      openExisting: "既存のサンプルを開く",
      createCopy: "新しいコピーを作成",
      cancel: "キャンセル",
      loaded: "サンプルプロジェクトを読み込みました。"
    },
    columnType: {
      number: "数値",
      text: "テキスト",
      category: "カテゴリ",
      boolean: "真偽値",
      date: "日付"
    },
    columnRole: {
      feature: "特徴量",
      target: "目標",
      metadata: "メタデータ",
      ignored: "無視"
    },
    backup: {
      title: "エクスポート / バックアップ",
      exportCurrent: "現在のプロジェクトをエクスポート",
      importProject: "プロジェクトをインポート",
      exportCsv: "CSV をエクスポート",
      importCsv: "CSV をインポート",
      exportAll: "すべてのプロジェクトバックアップをエクスポート",
      importAll: "すべてのプロジェクトバックアップをインポート"
    },
    ml: {
      noModel: "モデル未学習",
      empty: "このプロジェクトには機械学習設定が保存されていません。",
      explanation: "機械学習アルゴリズム自体は汎用的です。同じ回帰・分類アルゴリズムを、導電率、硬度、密度、インピーダンスパラメータなどの実験目標に利用できます。変わるのは、入力特徴量、予測対象、タスクの種類、データ品質です。",
      task: "タスク",
      regression: "回帰",
      features: "特徴量",
      target: "目標",
      model: "モデル",
      linearRegression: "線形回帰",
      gaussianProcessRegression: "ガウス過程回帰",
      trainTestSplit: "学習/テスト分割",
      standardize: "数値特徴量を標準化",
      trainModel: "モデルを学習",
      metrics: "回帰指標",
      r2: "R²",
      mae: "MAE",
      rmse: "RMSE",
      averageUncertainty: "平均予測不確実性",
      rowsUsed: "{count} 件の有効な行",
      predictedVsExperimental: "予測値 vs 実験値",
      residualPlot: "残差プロット",
      notEnoughData: "少なくとも 1 つの特徴量、1 つの目標、十分な完全な数値行を選択してください。",
      actual: "実験値",
      predicted: "予測値",
      residual: "残差",
      gprShortLabel: "GPR",
      gprExplanation: "ガウス過程回帰は、小規模な科学・材料実験データに適しています。予測値だけでなく予測不確実性も出力できるため、実験条件の最適化に有用です。",
      gprMaterialsNote: "ガウス過程回帰は、小規模データに適しており不確実性も評価できるため、材料最適化で有用です。ただし、結果はデータ品質、特徴量選択、実験誤差に依存します。",
      gprSmallDatasetWarning: "現在のデータ数は非常に少ないです。ガウス過程回帰は実行できますが、予測不確実性が大きくなる可能性があります。",
      gprLargeDatasetWarning: "ガウス過程回帰は大規模データでは遅くなる場合があります。学習が遅い場合は、ランダムフォレストや勾配ブースティングの使用を検討してください。",
      gprUnstable: "ガウス過程回帰の学習に失敗しました。カーネル行列が不安定です。ノイズ分散を大きくするか、重複データを減らしてください。",
      advanced: "詳細モード",
      gprLengthScale: "長さ尺度",
      gprSignalVariance: "信号分散",
      gprNoiseVariance: "ノイズ分散",
      gprJitter: "Jitter",
      gprTrainingMode: "GPR 学習モード",
      gprMode_fast: "高速 GPR",
      gprMode_optimized: "最適化 GPR",
      gprOptimizationIterations: "最適化反復回数",
      gprOptimizationSeed: "最適化シード",
      gprStandardizeTarget: "目標値を標準化",
      gprTraining: "ガウス過程回帰を学習中...",
      gprIteration: "反復 {current} / {total}",
      gprCurrentBestRmse: "現在の最良検証 RMSE",
      gprBestLengthScale: "最良 length_scale",
      gprBestSignalVariance: "最良 signal_variance",
      gprBestNoiseVariance: "最良 noise_variance",
      gprTrainingCompleted: "GPR 学習完了",
      gprBestValidationRmse: "最良検証 RMSE",
      gprFastCompleted: "高速 GPR はデフォルトカーネルパラメータで完了しました。",
      gprIterationExplanation: "ガウス過程回帰はニューラルネットワークのような epoch を使用しません。ここで表示される反復回数はカーネルのハイパーパラメータ最適化に使用されます。"
    },
    recommendation: {
      explanation: "このページでは、学習済みモデルを用いて、指定した特徴量範囲内で生成した新しい候補条件を予測します。元データを単に描画するものではありません。",
      modelBasedNotice: "推薦結果は、元の実験行から直接選ぶのではなく、モデルが予測した新しい候補条件から生成されます。",
      noModel: "候補条件を生成する前に、回帰モデルを学習してください。",
      target: "目標列",
      rankingDirection: "ランキング方向",
      highToLow: "高い順",
      lowToHigh: "低い順",
      topN: "推薦数",
      custom: "カスタム",
      customTopN: "カスタム数",
      generationMethod: "候補生成方法",
      grid: "範囲グリッド",
      random: "ランダムサンプル",
      sampleCount: "ランダムサンプル数",
      randomSeed: "ランダムシード",
      maxCandidates: "最大候補数",
      candidateGeneration: "候補生成",
      features: "特徴量範囲と固定値",
      featureRangeHelp: "すべてのモデル特徴量は、学習データ範囲または既存値から自動初期化されます。その特徴量を学習平均で固定したい場合のみ行を削除してください。",
      addFeatureRange: "特徴量範囲を復元",
      noFeatureRanges: "すべての特徴量行が削除されています。再度探索するには特徴量範囲を復元してください。",
      defaultFixedFeatures: "デフォルト固定特徴量",
      defaultFixed: "デフォルト",
      feature: "特徴量",
      mode: "モード",
      fixed: "固定値",
      range: "範囲",
      observed: "既存値",
      fixedValue: "固定値",
      min: "最小",
      max: "最大",
      step: "ステップ",
      enableConstraint: "組成合計制約",
      compositionColumns: "組成列",
      targetSum: "目標合計",
      tolerance: "許容差",
      advanced: "詳細モード",
      recommendationMode: "推薦モード",
      best: "予測値を優先",
      lowUncertainty: "不確実性が低い",
      exploration: "不確実性が高い領域を探索",
      balanced: "予測値と不確実性のバランス",
      beta: "Beta",
      numericPrecision: "数値精度",
      precision_2: "小数 2 桁",
      precision_4: "小数 4 桁",
      precision_6: "小数 6 桁",
      precision_scientific: "科学表記",
      estimatedCount: "推定候補数：{count}",
      estimatedBeforeConstraints: "制約前の推定候補数：{count}",
      validAfterConstraints: "制約後の有効候補数：{count}",
      fullGridTooLargeRandom: "完全なグリッドが大きすぎるため、ランダムサンプリングを使用します。",
      generate: "推薦を生成",
      tooManyCandidates: "候補条件が多すぎます。ステップ幅を大きくするか、範囲を狭くしてください。",
      tooManyCandidatesDetailed: "候補数が多すぎます。ステップ幅を大きくする、範囲を狭くする、またはランダムサンプリングを使用してください。",
      noFeatureSettings: "少なくとも1つの特徴量範囲または固定値を設定してください。",
      noCandidates: "選択した範囲と制約に一致する候補条件がありません。",
      constraintNoCandidates: "組成合計制約を満たす候補条件がありません。選択した組成列、範囲、目標合計が一致しているか確認してください。",
      possibleSumRange: "可能な合計範囲",
      constraintOutOfRange: "目標合計は、選択した組成列と特徴量範囲の可能範囲外です。",
      to: "〜",
      unsupportedModel: "この学習済みモデルは数値特徴量条件のみ推薦できます。",
      generated: "{count} 件の推薦を生成しました。",
      results: "推薦候補条件",
      generatedSummary: "{target} について、生成された {total} 件の条件から {count} 件の候補を表示しています。",
      noResults: "推薦を生成すると、モデルでランキングした候補条件が表示されます。",
      exportCsv: "推薦を CSV としてエクスポート",
      saveTable: "推薦を新しいデータテーブルとして保存",
      createProject: "推薦から新規プロジェクトを作成",
      copyTop: "選択した候補をコピー",
      addToPrediction: "選択した候補を予測ページに追加",
      filter: "推薦をフィルター",
      selectCandidate: "選択",
      rank: "順位",
      predictedTarget: "予測 {target}",
      uncertainty: "不確実性",
      lowerBound: "下限",
      upperBound: "上限",
      score: "スコア",
      rankingPlot: "予測目標ランキング",
      candidateInsightMap: "候補インサイトマップ",
      candidateInsightDescription: "モデル生成の推薦候補のみを表示し、元データのインサイトマップとは分けています。",
      savedTable: "推薦をプロジェクトデータテーブルとして保存しました。",
      copied: "候補をコピーしました。",
      copyFailed: "候補をコピーできませんでした。",
      addedToPrediction: "候補を予測ページに追加しました。",
      projectCreated: "推薦プロジェクトを作成しました。"
    },
    confirm: {
      deleteProject: "このプロジェクトを削除しますか？バックアップをエクスポートしていない場合、この操作は元に戻せません。",
      clearRows: "このプロジェクトのすべての行を消去しますか？",
      resetColumns: "すべての列をリセットしますか？既存のセル値も削除されます。"
    },
    message: {
      projectCreated: "プロジェクトを作成しました。",
      projectRenamed: "プロジェクト名を変更しました。",
      projectDeleted: "プロジェクトを削除しました。",
      projectImported: "プロジェクトをインポートしました。",
      csvImported: "CSV をインポートしました。",
      backupImported: "{count} 件のプロジェクトをインポートしました。",
      duplicated: "「{name}」を複製しました。"
    },
    errors: {
      storageInit: "ブラウザストレージを初期化できませんでした。",
      storageTitle: "ブラウザストレージエラー",
      storageFallback: "IndexedDB を開けませんでした。",
      projectRequired: "先にプロジェクトを開くか作成してください。",
      createProject: "プロジェクトを作成できませんでした。",
      projectAction: "プロジェクト操作に失敗しました。",
      importFailed: "インポートに失敗しました。",
      backupImportFailed: "バックアップのインポートに失敗しました。",
      csvImportFailed: "CSV のインポートに失敗しました。",
      renderFailed: "現在のビューを表示できませんでした。"
    }
  }
};

const navLabelKeys = {
  dashboard: "nav.dashboard",
  settings: "nav.settings",
  columns: "nav.columns",
  data: "nav.data",
  plots: "nav.plots",
  ml: "nav.ml",
  prediction: "nav.prediction",
  recommendation: "nav.recommendation",
  backup: "nav.backup"
};

const statusKeyByLabel = new Map([
  ["Saved", "saved"],
  ["Unsaved changes", "unsaved"],
  ["Saving...", "saving"],
  ["Save failed", "saveFailed"]
]);

const manager = new ProjectManager();
const state = {
  activeTab: "dashboard",
  projects: [],
  currentProject: null,
  language: loadLanguage(),
  saveStatusKey: "saved"
};

const view = document.getElementById("main-content") || document.getElementById("view");
const projectLabel = document.querySelector("#currentProjectLabel");
const saveStatus = document.querySelector("#saveStatus");
const messageRegion = document.querySelector("#messageRegion");
const eyebrowLabel = document.querySelector("#eyebrowLabel");
const appTitleLabel = document.querySelector("#appTitleLabel");
const topLanguageLabel = document.querySelector("#topLanguageLabel");
const sidebar = document.querySelector(".sidebar");

const autosave = new AutoSaveController(async (project) => {
  await manager.saveCurrent(project);
  state.projects = manager.projects;
  if (state.activeTab === "dashboard") render();
  updateHeader();
}, updateSaveStatus);

function loadLanguage() {
  const stored = safeStorageGet(LANGUAGE_STORAGE_KEY);
  if (stored && translations[stored]) return stored;
  const browserLanguage = String(navigator.language || "en").toLowerCase();
  if (browserLanguage.startsWith("zh")) return "zh";
  if (browserLanguage.startsWith("ja")) return "ja";
  return "en";
}

function safeStorageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    console.warn("Could not save browser preference.", error);
  }
}

function languageMeta() {
  return languages.find((language) => language.code === state.language) || languages[0];
}

function locale() {
  return languageMeta().locale;
}

function t(key, values = {}) {
  const parts = key.split(".");
  let value = translations[state.language] || translations.en;
  for (const part of parts) {
    value = value?.[part];
  }
  if (typeof value !== "string") {
    value = translations.en;
    for (const part of parts) {
      value = value?.[part];
    }
  }
  const template = typeof value === "string" ? value : key;
  return template.replace(/\{(\w+)}/g, (_, name) => String(values[name] ?? ""));
}

function languageOptions() {
  return languages.map((language) => `
    <option value="${language.code}" ${language.code === state.language ? "selected" : ""}>${escapeHtml(language.label)}</option>
  `).join("");
}

function syncLanguageSelectors() {
  document.querySelectorAll("[data-language-select]").forEach((select) => {
    select.innerHTML = languageOptions();
    select.value = state.language;
    select.setAttribute("aria-label", t("language.label"));
  });
}

function setLanguage(language) {
  if (!translations[language] || language === state.language) return;
  const shouldReopenCreateModal = Boolean(view?.querySelector("#createProjectDialog")?.open);
  state.language = language;
  safeStorageSet(LANGUAGE_STORAGE_KEY, language);
  render();
  if (shouldReopenCreateModal) {
    const dialog = view?.querySelector("#createProjectDialog");
    if (dialog) {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    }
  }
}

function updateStaticText() {
  const language = languageMeta();
  document.documentElement.lang = language.htmlLang;
  document.title = t("app.title");
  if (eyebrowLabel) eyebrowLabel.textContent = t("app.eyebrow");
  if (appTitleLabel) appTitleLabel.textContent = t("app.title");
  if (topLanguageLabel) topLanguageLabel.textContent = t("language.label");
}

async function init() {
  console.log("MatOpt Lab starting...");
  bindNavigation();
  document.addEventListener("change", (event) => {
    if (!event.target.matches("[data-language-select]")) return;
    setLanguage(event.target.value);
  });
  try {
    if (!view) {
      throw new Error("Main content container #main-content was not found.");
    }
    updateStaticText();
    console.log("Initializing storage...");
    state.projects = await manager.refresh();
    console.log("Storage initialized");
    console.log("Projects loaded:", state.projects);
    console.log("Rendering dashboard");
    safeRender(render);
  } catch (error) {
    console.error("MatOpt Lab initialization failed:", error);
    updateStaticText();
    syncLanguageSelectors();
    showMessage(error.message || t("errors.storageInit"), "error");
    showFatalError(error);
  }
}

function showFatalError(error) {
  const main = view || document.getElementById("main-content") || document.getElementById("view");
  if (!main) {
    console.error("Fatal error could not be rendered because the main content container is missing.", error);
    return;
  }
  main.innerHTML = `
    <section class="panel error-panel">
      <h2>Application failed to start</h2>
      <p>The workspace could not be initialized.</p>
      <pre>${escapeHtml(String(error?.message || error || t("errors.storageFallback")))}</pre>
    </section>
  `;
}

function safeRender(renderFunction) {
  try {
    renderFunction();
  } catch (error) {
    console.error("Render failed:", error);
    showFatalError(error);
  }
}

function bindNavigation() {
  sidebar?.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-tab], [data-action='back-dashboard']");
    if (!button) return;

    if (button.dataset.action === "back-dashboard") {
      if (state.currentProject) {
        syncCurrentProjectList();
        await autosave.flush(state.currentProject);
        state.projects = manager.projects;
      }
      state.currentProject = null;
      state.activeTab = "dashboard";
      updateSaveStatus("Saved");
      render();
      return;
    }

    if (button.hasAttribute("data-project-required") && !state.currentProject) {
      showMessage(t("errors.projectRequired"), "error");
      return;
    }

    state.activeTab = button.dataset.tab;
    render();
  });
}

function updateHeader() {
  updateStaticText();
  syncLanguageSelectors();
  projectLabel.textContent = state.currentProject
    ? t("status.projectOpen", { name: state.currentProject.projectName })
    : t("status.noProjectOpen");
  updateSaveStatus(state.saveStatusKey);
}

function updateSaveStatus(status) {
  const key = statusKeyByLabel.get(status) || status || "saved";
  state.saveStatusKey = key;
  saveStatus.textContent = t(`status.${key}`);
  saveStatus.className = "save-status";
  if (key === "saving") saveStatus.classList.add("is-saving");
  else if (key === "unsaved") saveStatus.classList.add("is-unsaved");
  else if (key === "saveFailed") saveStatus.classList.add("is-error");
  else saveStatus.classList.add("is-saved");
}

function updateNavigation() {
  if (!sidebar) return;
  if (!state.currentProject) {
    sidebar.innerHTML = `
      <button class="nav-item ${state.activeTab === "dashboard" ? "is-active" : ""}" data-tab="dashboard">
        ${escapeHtml(t("nav.dashboard"))}
      </button>
    `;
    return;
  }

  const workspaceTabs = ["settings", "columns", "data", "plots", "ml", "prediction", "recommendation", "backup"];
  sidebar.innerHTML = `
    <button class="nav-item nav-back" data-action="back-dashboard">${escapeHtml(t("nav.backToDashboard"))}</button>
    ${workspaceTabs.map((tab) => `
      <button class="nav-item ${state.activeTab === tab ? "is-active" : ""}" data-tab="${escapeHtml(tab)}" data-project-required>
        ${escapeHtml(t(navLabelKeys[tab]))}
      </button>
    `).join("")}
  `;
}

function showMessage(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast ${type === "error" ? "is-error" : ""}`;
  toast.textContent = message;
  messageRegion.append(toast);
  setTimeout(() => toast.remove(), 4200);
}

function render() {
  if (!state.currentProject && state.activeTab !== "dashboard") {
    state.activeTab = "dashboard";
  }
  if (state.currentProject && state.activeTab === "dashboard") {
    state.activeTab = "settings";
  }
  updateHeader();
  updateNavigation();

  try {
    if (state.activeTab === "dashboard") renderDashboard();
    else if (state.activeTab === "settings") renderSettings();
    else if (state.activeTab === "columns") renderColumnsView(view, state.currentProject, handleProjectChange, showMessage, t);
    else if (state.activeTab === "data") renderDataView(view, state.currentProject, handleProjectChange, showMessage, t);
    else if (state.activeTab === "plots") renderPlotsView(view, state.currentProject, handleProjectChange, t);
    else if (state.activeTab === "ml") renderMlView(view, state.currentProject, handleProjectChange, showMessage, t);
    else if (state.activeTab === "prediction") renderPredictionView(view, state.currentProject, handleProjectChange, showMessage, t);
    else if (state.activeTab === "recommendation") renderRecommendationView(view, state.currentProject, handleProjectChange, showMessage, t, {
      createProjectFromRecommendations: createProjectFromRecommendations,
      addCandidateToPrediction: addCandidateToPrediction
    });
    else if (state.activeTab === "backup") renderBackup();
  } catch (error) {
    if (state.activeTab === "dashboard") {
      console.error("Dashboard render failed:", error);
    }
    console.error("MatOpt Lab render failed:", error);
    view.innerHTML = `
      <section class="panel">
        <h2>${escapeHtml(t("errors.renderFailed"))}</h2>
        <p class="muted">${escapeHtml(error.message || "")}</p>
      </section>
    `;
    showMessage(t("errors.renderFailed"), "error");
  }
}

function syncCurrentProjectList() {
  if (!state.currentProject) return;
  const projectIndex = state.projects.findIndex((project) => project.projectId === state.currentProject.projectId);
  if (projectIndex === -1) {
    state.projects = [clone(state.currentProject), ...state.projects];
    return;
  }
  state.projects = state.projects.map((project, index) => (
    index === projectIndex ? clone(state.currentProject) : project
  ));
}

function handleProjectChange(options = {}) {
  if (!state.currentProject) return;
  state.currentProject.updatedAt = nowIso();
  syncCurrentProjectList();
  autosave.markDirty(state.currentProject);
  updateHeader();
  if (options.rerender) render();
}

function projectCard(project) {
  return `
    <article class="project-card" data-project-id="${escapeHtml(project.projectId)}">
      <h3>${escapeHtml(project.projectName)}</h3>
      <p class="project-meta-line">${escapeHtml(t("project.rows"))}: ${project.rows?.length || 0} | ${escapeHtml(t("project.columns"))}: ${project.columns?.length || 0}</p>
      <p class="project-meta-line">${escapeHtml(t("project.lastModifiedDate"))}: ${escapeHtml(formatDate(project.updatedAt, locale()))}</p>
      <div class="card-actions">
        <button class="button-primary" data-action="open">${escapeHtml(t("project.open"))}</button>
        <button data-action="rename">${escapeHtml(t("project.rename"))}</button>
        <button data-action="duplicate">${escapeHtml(t("project.duplicate"))}</button>
        <button data-action="export">${escapeHtml(t("project.export"))}</button>
        <button class="button-danger" data-action="delete">${escapeHtml(t("project.delete"))}</button>
      </div>
    </article>
  `;
}

function renderDashboard() {
  view.innerHTML = `
    <div class="dashboard-hero">
      <div>
        <h2>${escapeHtml(t("app.title"))}</h2>
        <p>${escapeHtml(t("app.description"))}</p>
      </div>
    </div>

    <section class="panel stack">
      <div class="form-actions">
        <button type="button" class="button-primary" id="openCreateProjectDialog">${escapeHtml(t("dashboard.createProject"))}</button>
        <button type="button" id="dashboardImportProject">${escapeHtml(t("dashboard.importProject"))}</button>
        <button type="button" id="loadExampleProjectButton">${escapeHtml(t("dashboard.loadExample"))}</button>
        <input class="hidden-input" id="dashboardProjectFile" type="file" accept=".json,.sdml.json,application/json">
      </div>
      <div class="data-warning">${escapeHtml(t("dashboard.storageWarning"))}</div>
    </section>

    <dialog id="createProjectDialog" class="modal-dialog" aria-labelledby="createProjectTitle">
      <form id="newProjectForm" class="form-grid modal-form" autocomplete="off">
        <div class="modal-header span-2">
          <h3 id="createProjectTitle">${escapeHtml(t("modal.title"))}</h3>
        </div>
        <label class="span-2">
          ${escapeHtml(t("modal.name"))}
          <input name="name" required placeholder="${escapeHtml(t("modal.namePlaceholder"))}">
        </label>
        <div class="form-actions span-2">
          <button class="button-primary" type="submit">${escapeHtml(t("modal.create"))}</button>
          <button type="button" id="cancelCreateProject">${escapeHtml(t("modal.cancel"))}</button>
        </div>
      </form>
    </dialog>

    <dialog id="exampleProjectDialog" class="modal-dialog" aria-labelledby="exampleProjectTitle">
      <div class="modal-form stack">
        <div class="modal-header">
          <h3 id="exampleProjectTitle">${escapeHtml(t("example.existsTitle"))}</h3>
        </div>
        <p class="muted">${escapeHtml(t("example.existsMessage"))}</p>
        <div class="form-actions">
          <button class="button-primary" type="button" data-example-choice="open">${escapeHtml(t("example.openExisting"))}</button>
          <button type="button" data-example-choice="copy">${escapeHtml(t("example.createCopy"))}</button>
          <button type="button" data-example-choice="cancel">${escapeHtml(t("example.cancel"))}</button>
        </div>
      </div>
    </dialog>

    <section class="panel">
      <h3>${escapeHtml(t("dashboard.projectsTitle"))}</h3>
      ${state.projects.length ? `<div class="project-list">${state.projects.map(projectCard).join("")}</div>` : `<div class="empty-state">${escapeHtml(t("dashboard.emptyProjects"))}</div>`}
    </section>
  `;

  const dialog = view.querySelector("#createProjectDialog");
  const closeDialog = () => {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  };
  view.querySelector("#openCreateProjectDialog").addEventListener("click", () => {
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    dialog.querySelector("input[name='name']").focus();
  });
  view.querySelector("#cancelCreateProject").addEventListener("click", closeDialog);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog();
  });
  view.querySelector("#loadExampleProjectButton").addEventListener("click", handleLoadExampleProject);

  view.querySelector("#newProjectForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    try {
      const project = await manager.createProject({
        name: formData.get("name"),
        language: state.language
      });
      state.currentProject = project;
      state.projects = manager.projects;
      state.activeTab = "columns";
      updateSaveStatus("Saved");
      render();
      showMessage(t("message.projectCreated"));
    } catch (error) {
      console.error("Project creation failed:", error);
      showMessage(error.message || t("errors.createProject"), "error");
    }
  });

  bindImportExportControls("dashboard");

  view.querySelectorAll(".project-card").forEach((card) => {
    card.addEventListener("click", async (event) => {
      const action = event.target.closest("[data-action]")?.dataset.action;
      if (!action) return;
      const projectId = card.dataset.projectId;
      try {
        await handleProjectAction(action, projectId);
      } catch (error) {
        console.error("Project action failed:", error);
        showMessage(error.message || t("errors.projectAction"), "error");
      }
    });
  });
}

function findExampleProject() {
  return state.projects.find((project) => project.exampleProjectKey === EXAMPLE_PROJECT_KEY);
}

function askExampleProjectChoice() {
  const dialog = view.querySelector("#exampleProjectDialog");
  if (!dialog) return Promise.resolve("cancel");

  return new Promise((resolve) => {
    const closeDialog = (choice) => {
      dialog.removeEventListener("click", handleClick);
      dialog.removeEventListener("cancel", handleCancel);
      if (typeof dialog.close === "function" && dialog.open) dialog.close();
      else dialog.removeAttribute("open");
      resolve(choice);
    };
    const handleClick = (event) => {
      if (event.target === dialog) {
        closeDialog("cancel");
        return;
      }
      const choice = event.target.closest("[data-example-choice]")?.dataset.exampleChoice;
      if (choice) closeDialog(choice);
    };
    const handleCancel = (event) => {
      event.preventDefault();
      closeDialog("cancel");
    };

    dialog.addEventListener("click", handleClick);
    dialog.addEventListener("cancel", handleCancel);
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  });
}

async function handleLoadExampleProject() {
  await manager.refresh();
  state.projects = manager.projects;
  const existing = findExampleProject();
  let choice = existing ? await askExampleProjectChoice() : "copy";
  if (choice === "cancel") return;

  if (choice === "open" && existing) {
    state.currentProject = await manager.openProject(existing.projectId);
  } else {
    state.currentProject = await manager.createExample({
      name: uniqueProjectName(t("example.projectName")),
      note: t("example.note"),
      language: state.language
    });
  }

  state.projects = manager.projects;
  state.activeTab = "data";
  updateSaveStatus("Saved");
  render();
  showMessage(t("example.loaded"));
}

async function handleProjectAction(action, projectId) {
  if (action === "open") {
    state.currentProject = await manager.openProject(projectId);
    state.activeTab = "settings";
    updateSaveStatus("Saved");
    render();
    return;
  }

  if (action === "rename") {
    const project = state.projects.find((item) => item.projectId === projectId);
    const name = prompt(t("project.rename"), project?.projectName || "");
    if (!name) return;
    await manager.renameProject(projectId, name);
    state.projects = manager.projects;
    if (state.currentProject?.projectId === projectId) state.currentProject = manager.currentProject;
    render();
    showMessage(t("message.projectRenamed"));
    return;
  }

  if (action === "duplicate") {
    const project = await manager.duplicateProject(projectId);
    state.projects = manager.projects;
    showMessage(t("message.duplicated", { name: project.projectName }));
    render();
    return;
  }

  if (action === "delete") {
    const confirmed = confirm(t("confirm.deleteProject"));
    if (!confirmed) return;
    await manager.deleteProject(projectId);
    state.currentProject = manager.currentProject;
    state.projects = manager.projects;
    render();
    showMessage(t("message.projectDeleted"));
    return;
  }

  if (action === "export") {
    const project = state.projects.find((item) => item.projectId === projectId);
    if (project) exportProjectFile(project, state.language);
  }
}

function renderSettings() {
  const project = state.currentProject;
  view.innerHTML = `
    <div class="view-header">
      <div>
        <h2>${escapeHtml(t("nav.settings"))}</h2>
        <p>${escapeHtml(project.projectName)}</p>
      </div>
    </div>

    <section class="panel">
      <form class="form-grid" id="settingsForm" autocomplete="off">
        <label class="span-2">
          ${escapeHtml(t("modal.name"))}
          <input name="projectName" value="${escapeHtml(project.projectName)}" required>
        </label>
        <div class="form-actions span-2">
          <button class="button-primary" type="submit">${escapeHtml(t("project.rename"))}</button>
        </div>
        <label>
          ${escapeHtml(t("project.createdDate"))}
          <input value="${escapeHtml(formatDate(project.createdAt, locale()))}" readonly>
        </label>
        <label>
          ${escapeHtml(t("project.lastModifiedDate"))}
          <input value="${escapeHtml(formatDate(project.updatedAt, locale()))}" readonly>
        </label>
        <label>
          ${escapeHtml(t("project.columns"))}
          <input value="${project.columns.length}" readonly>
        </label>
        <label>
          ${escapeHtml(t("project.rows"))}
          <input value="${project.rows.length}" readonly>
        </label>
      </form>
    </section>
  `;

  view.querySelector("#settingsForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    project.projectName = normalizeName(form.projectName.value);
    project.updatedAt = nowIso();
    await autosave.flush(project);
    state.projects = manager.projects;
    render();
    showMessage(t("message.projectRenamed"));
  });
}

async function createProjectFromRecommendations(sourceProject, result) {
  if (!result?.rows?.length) return;
  const timestamp = nowIso();
  const project = createEmptyProject(uniqueProjectName(`${sourceProject.projectName} Recommendations`), {
    language: state.language
  });
  const sourceColumns = new Map(sourceProject.columns.map((column) => [column.name, column]));
  const featureColumns = result.featureNames.map((feature) => {
    const sourceColumn = sourceColumns.get(feature);
    return createColumn(feature, {
      type: isRecommendationNumericColumn(sourceColumn) ? "number" : sourceColumn?.type || "text",
      unit: sourceColumn?.unit || "",
      role: "feature"
    });
  });
  const predictedColumn = createColumn(`Predicted_${result.target}`, { type: "number", role: "target" });
  const extraColumns = result.hasUncertainty
    ? [
        createColumn("Uncertainty", { type: "number", role: "metadata" }),
        createColumn("Lower_bound", { type: "number", role: "metadata" }),
        createColumn("Upper_bound", { type: "number", role: "metadata" })
      ]
    : [];
  const scoreColumns = result.recommendationMode === "balanced"
    ? [createColumn("Recommendation_score", { type: "number", role: "metadata" })]
    : [];
  project.columns = [
    createColumn("Rank", { type: "number", role: "metadata" }),
    ...featureColumns,
    predictedColumn,
    ...extraColumns,
    ...scoreColumns
  ];
  const columnByName = new Map(project.columns.map((column) => [column.name, column]));
  project.rows = result.rows.map((item) => {
    const cells = {};
    cells[columnByName.get("Rank").id] = item.rank;
    result.featureNames.forEach((feature) => {
      cells[columnByName.get(feature).id] = item.features[feature];
    });
    cells[predictedColumn.id] = item.predicted;
    if (result.hasUncertainty) {
      cells[columnByName.get("Uncertainty").id] = item.uncertainty ?? "";
      cells[columnByName.get("Lower_bound").id] = item.lowerBound ?? "";
      cells[columnByName.get("Upper_bound").id] = item.upperBound ?? "";
    }
    if (result.recommendationMode === "balanced") {
      cells[columnByName.get("Recommendation_score").id] = item.score;
    }
    return {
      id: createId("row"),
      createdAt: timestamp,
      updatedAt: timestamp,
      cells
    };
  });
  project.notes = `Recommendation candidates generated from ${sourceProject.projectName} for ${result.target}.`;
  project.recommendationSource = {
    projectId: sourceProject.projectId,
    projectName: sourceProject.projectName,
    resultId: result.id,
    generatedAt: result.generatedAt
  };

  state.currentProject = await manager.importProject(project, { mode: "new", projectName: project.projectName });
  state.projects = manager.projects;
  state.activeTab = "data";
  updateSaveStatus("Saved");
  render();
  showMessage(t("recommendation.projectCreated"));
}

function addCandidateToPrediction(row, result) {
  const project = state.currentProject;
  if (!project || !row) return;
  project.predictionSettings = {
    modelId: result.modelId,
    target: result.target,
    values: { ...row.features },
    updatedAt: nowIso()
  };
  handleProjectChange({ rerender: false });
  state.activeTab = "prediction";
  render();
  showMessage(t("recommendation.addedToPrediction"));
}

function renderBackup() {
  const project = state.currentProject;
  view.innerHTML = `
    <div class="view-header">
      <div>
        <h2>${escapeHtml(t("backup.title"))}</h2>
        <p>${escapeHtml(project.projectName)}</p>
      </div>
    </div>

    <section class="panel stack">
      <div class="data-warning">${escapeHtml(t("dashboard.storageWarning"))}</div>
      <div class="placeholder-grid">
        <button type="button" id="exportCurrentProject">${escapeHtml(t("backup.exportCurrent"))}</button>
        <button type="button" id="importCurrentProject">${escapeHtml(t("backup.importProject"))}</button>
        <button type="button" id="exportCurrentCsv">${escapeHtml(t("backup.exportCsv"))}</button>
        <button type="button" id="importCurrentCsv">${escapeHtml(t("backup.importCsv"))}</button>
        <button type="button" id="exportAllBackup">${escapeHtml(t("backup.exportAll"))}</button>
        <button type="button" id="importAllBackup">${escapeHtml(t("backup.importAll"))}</button>
      </div>
      <input class="hidden-input" id="backupProjectFile" type="file" accept=".json,.sdml.json,application/json">
      <input class="hidden-input" id="backupCsvFile" type="file" accept=".csv,text/csv">
      <input class="hidden-input" id="backupAllFile" type="file" accept=".json,application/json">
    </section>
  `;

  view.querySelector("#exportCurrentProject").addEventListener("click", () => exportProjectFile(project, state.language));
  view.querySelector("#exportCurrentCsv").addEventListener("click", () => exportProjectCsv(project));
  view.querySelector("#exportAllBackup").addEventListener("click", () => exportBackupFile(state.projects));
  view.querySelector("#importCurrentProject").addEventListener("click", () => view.querySelector("#backupProjectFile").click());
  view.querySelector("#importAllBackup").addEventListener("click", () => view.querySelector("#backupAllFile").click());
  view.querySelector("#importCurrentCsv").addEventListener("click", () => view.querySelector("#backupCsvFile").click());

  view.querySelector("#backupProjectFile").addEventListener("change", handleProjectFileInput);
  view.querySelector("#backupAllFile").addEventListener("change", handleBackupFileInput);
  view.querySelector("#backupCsvFile").addEventListener("change", async (event) => {
    const [file] = event.target.files || [];
    if (!file) return;
    try {
      const text = await readFileAsText(file);
      importCsvIntoProject(project, text);
      handleProjectChange({ rerender: true });
      showMessage(t("message.csvImported"));
    } catch (error) {
      console.error("CSV import failed:", error);
      showMessage(error.message || t("errors.csvImportFailed"), "error");
    } finally {
      event.target.value = "";
    }
  });
}

function bindImportExportControls(prefix) {
  const projectInput = view.querySelector(`#${prefix}ProjectFile`);
  const backupInput = view.querySelector(`#${prefix}BackupFile`);
  view.querySelector(`#${prefix}ImportProject`)?.addEventListener("click", () => projectInput.click());
  view.querySelector(`#${prefix}ExportBackup`)?.addEventListener("click", () => exportBackupFile(state.projects));
  view.querySelector(`#${prefix}ImportBackup`)?.addEventListener("click", () => backupInput.click());
  projectInput?.addEventListener("change", handleProjectFileInput);
  backupInput?.addEventListener("change", handleBackupFileInput);
}

async function handleProjectFileInput(event) {
  const [file] = event.target.files || [];
  if (!file) return;
  try {
    const project = await readProjectFile(file);
    await importProjectWithConflictResolution(project);
  } catch (error) {
    console.error("Project import failed:", error);
    showMessage(error.message || t("errors.importFailed"), "error");
  } finally {
    event.target.value = "";
  }
}

async function handleBackupFileInput(event) {
  const [file] = event.target.files || [];
  if (!file) return;
  try {
    const projects = await readBackupFile(file);
    await importBackupWithConflictResolution(projects);
  } catch (error) {
    console.error("Backup import failed:", error);
    showMessage(error.message || t("errors.backupImportFailed"), "error");
  } finally {
    event.target.value = "";
  }
}

function uniqueProjectName(baseName) {
  const existing = new Set(state.projects.map((project) => project.projectName.toLowerCase()));
  if (!existing.has(baseName.toLowerCase())) return baseName;
  let index = 2;
  let candidate = `${baseName} (${index})`;
  while (existing.has(candidate.toLowerCase())) {
    index += 1;
    candidate = `${baseName} (${index})`;
  }
  return candidate;
}

async function importProjectWithConflictResolution(project) {
  await manager.refresh();
  state.projects = manager.projects;
  const existing = manager.findByName(project.projectName);
  let options = { mode: "new" };

  if (existing) {
    const choice = prompt(`A project named "${project.projectName}" already exists. Type "rename", "overwrite", or "cancel".`, "rename");
    if (!choice || choice.toLowerCase() === "cancel") return;
    if (choice.toLowerCase() === "overwrite") {
      if (!confirm(`Overwrite "${existing.projectName}"?`)) return;
      options = {
        mode: "overwrite",
        targetProjectId: existing.projectId,
        createdAt: existing.createdAt,
        projectName: existing.projectName
      };
    } else {
      const name = prompt("Imported project name", uniqueProjectName(`${project.projectName} Imported`));
      if (!name) return;
      options = { mode: "new", projectName: name };
    }
  }

  const imported = await manager.importProject(project, options);
  state.currentProject = imported;
  state.projects = manager.projects;
  state.activeTab = "settings";
  updateSaveStatus("Saved");
  render();
  showMessage(t("message.projectImported"));
}

async function importBackupWithConflictResolution(projects) {
  await manager.refresh();
  state.projects = manager.projects;
  const conflicts = projects.filter((project) => manager.findByName(project.projectName));
  let strategy = "rename";

  if (conflicts.length) {
    const choice = prompt(`Backup contains ${conflicts.length} name conflict${conflicts.length === 1 ? "" : "s"}. Type "rename", "overwrite", or "cancel".`, "rename");
    if (!choice || choice.toLowerCase() === "cancel") return;
    strategy = choice.toLowerCase() === "overwrite" ? "overwrite" : "rename";
  }

  let importedCount = 0;
  for (const project of projects) {
    await manager.refresh();
    state.projects = manager.projects;
    const existing = manager.findByName(project.projectName);
    if (existing && strategy === "overwrite") {
      await manager.importProject(project, {
        mode: "overwrite",
        targetProjectId: existing.projectId,
        createdAt: existing.createdAt,
        projectName: existing.projectName
      });
    } else {
      await manager.importProject(project, {
        mode: "new",
        projectName: existing ? uniqueProjectName(project.projectName) : project.projectName
      });
    }
    importedCount += 1;
  }

  state.currentProject = manager.currentProject;
  state.projects = manager.projects;
  state.activeTab = state.currentProject ? "settings" : "dashboard";
  updateSaveStatus("Saved");
  render();
  showMessage(t("message.backupImported", { count: importedCount }));
}

function renderStorageError(error) {
  view.innerHTML = `
    <section class="panel">
      <h2>${escapeHtml(t("errors.storageTitle"))}</h2>
      <p class="muted">${escapeHtml(error.message || t("errors.storageFallback"))}</p>
    </section>
  `;
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}

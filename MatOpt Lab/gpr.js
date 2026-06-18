const GPR_DEFAULTS = {
  lengthScale: 1,
  signalVariance: 1,
  noiseVariance: 1e-6,
  jitter: 1e-8,
  standardizeTarget: true,
  optimizationIterations: 50
};

function normalizeGprParams(settings = {}) {
  return {
    lengthScale: Number(settings.gprLengthScale || GPR_DEFAULTS.lengthScale) > 0
      ? Number(settings.gprLengthScale || GPR_DEFAULTS.lengthScale)
      : GPR_DEFAULTS.lengthScale,
    signalVariance: Number(settings.gprSignalVariance || GPR_DEFAULTS.signalVariance) > 0
      ? Number(settings.gprSignalVariance || GPR_DEFAULTS.signalVariance)
      : GPR_DEFAULTS.signalVariance,
    noiseVariance: Number(settings.gprNoiseVariance ?? GPR_DEFAULTS.noiseVariance) >= 0
      ? Number(settings.gprNoiseVariance ?? GPR_DEFAULTS.noiseVariance)
      : GPR_DEFAULTS.noiseVariance,
    jitter: Number(settings.gprJitter ?? GPR_DEFAULTS.jitter) > 0
      ? Number(settings.gprJitter ?? GPR_DEFAULTS.jitter)
      : GPR_DEFAULTS.jitter,
    standardizeTarget: settings.gprStandardizeTarget !== false
  };
}

function gprKernel(left, right, params = GPR_DEFAULTS) {
  const lengthScale = Number(params.lengthScale) > 0 ? Number(params.lengthScale) : GPR_DEFAULTS.lengthScale;
  const signalVariance = Number(params.signalVariance) > 0 ? Number(params.signalVariance) : GPR_DEFAULTS.signalVariance;
  let distanceSquared = 0;
  for (let index = 0; index < left.length; index += 1) {
    distanceSquared += (left[index] - right[index]) ** 2;
  }
  return signalVariance * Math.exp(-distanceSquared / (2 * lengthScale ** 2));
}

function gprTrainingError() {
  const error = new Error("GPR training failed because the kernel matrix was unstable. Try increasing the noise variance or reducing highly duplicated data.");
  error.code = "gprUnstable";
  return error;
}

function fitGaussianProcessRegression(trainRows, settings = {}) {
  const params = normalizeGprParams(settings);
  const targetValues = trainRows.map((row) => row.y);
  const targetMean = targetValues.reduce((sum, value) => sum + value, 0) / targetValues.length;
  const targetVariance = targetValues.reduce((sum, value) => sum + (value - targetMean) ** 2, 0) / targetValues.length;
  const targetStd = Math.sqrt(targetVariance) || 1;
  const xTrain = trainRows.map((row) => [...row.x]);
  const yTrain = params.standardizeTarget
    ? targetValues.map((value) => (value - targetMean) / targetStd)
    : [...targetValues];
  const size = trainRows.length;
  const kernelMatrix = Array.from({ length: size }, (_, row) => (
    Array.from({ length: size }, (_, column) => {
      const value = gprKernel(xTrain[row], xTrain[column], params);
      return row === column ? value + params.noiseVariance : value;
    })
  ));

  try {
    const decomposition = stableCholeskyDecomposition(kernelMatrix, params.jitter);
    const alpha = solveCholesky(decomposition.lower, yTrain);
    return {
      xTrain,
      yTrain,
      targetMean,
      targetStd,
      targetStandardized: params.standardizeTarget,
      lengthScale: params.lengthScale,
      signalVariance: params.signalVariance,
      noiseVariance: params.noiseVariance,
      jitter: decomposition.jitter,
      kernelParams: {
        lengthScale: params.lengthScale,
        signalVariance: params.signalVariance,
        noiseVariance: params.noiseVariance,
        jitter: decomposition.jitter
      },
      cholesky: decomposition.lower,
      alpha,
      trained: true
    };
  } catch {
    throw gprTrainingError();
  }
}

function gprValidationRmse(model, validationRows) {
  if (!validationRows.length) return Infinity;
  const sse = validationRows.reduce((sum, row) => {
    const predicted = predictGaussianProcessRegression(model, row.x).predicted;
    return sum + (row.y - predicted) ** 2;
  }, 0);
  return Math.sqrt(sse / validationRows.length);
}

function seededGprRandom(seedText) {
  let seed = Array.from(String(seedText || "gpr")).reduce((sum, char) => sum + char.charCodeAt(0), 97531);
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function sampleLogUniform(random, min, max) {
  const logMin = Math.log(min);
  const logMax = Math.log(max);
  return Math.exp(logMin + random() * (logMax - logMin));
}

function candidateGprSettings(baseSettings, params) {
  return {
    ...baseSettings,
    gprLengthScale: params.lengthScale,
    gprSignalVariance: params.signalVariance,
    gprNoiseVariance: params.noiseVariance
  };
}

async function optimizeGaussianProcessRegression(trainRows, validationRows, settings = {}, onProgress = () => {}) {
  const iterations = Math.max(1, Math.floor(Number(settings.gprOptimizationIterations || GPR_DEFAULTS.optimizationIterations)));
  const random = seededGprRandom(settings.gprOptimizationSeed || "MatOptLab-GPR");
  let best = null;

  for (let iteration = 1; iteration <= iterations; iteration += 1) {
    const params = iteration === 1
      ? normalizeGprParams(settings)
      : {
          lengthScale: sampleLogUniform(random, 0.1, 10),
          signalVariance: sampleLogUniform(random, 0.1, 10),
          noiseVariance: sampleLogUniform(random, 1e-8, 1e-2),
          jitter: Number(settings.gprJitter ?? GPR_DEFAULTS.jitter) || GPR_DEFAULTS.jitter,
          standardizeTarget: settings.gprStandardizeTarget !== false
        };

    try {
      const model = fitGaussianProcessRegression(trainRows, candidateGprSettings(settings, params));
      const rmse = gprValidationRmse(model, validationRows);
      if (!best || rmse < best.rmse) {
        best = { model, rmse, params };
      }
    } catch {
      // Some random parameter sets can be numerically unstable. Keep searching.
    }

    onProgress({
      iteration,
      iterations,
      bestRmse: best?.rmse ?? Infinity,
      params: best?.params || params
    });

    if (iteration % 3 === 0) {
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }

  if (!best) throw gprTrainingError();
  return {
    ...best.model,
    optimization: {
      enabled: true,
      iterations,
      objective: "validation_rmse",
      bestValidationRmse: best.rmse,
      bestParams: {
        lengthScale: best.params.lengthScale,
        signalVariance: best.params.signalVariance,
        noiseVariance: best.params.noiseVariance
      }
    }
  };
}

function predictGaussianProcessRegression(model, values) {
  const standardizedValues = values.map((rawValue, index) => {
    const numeric = Number(rawValue);
    return model.standardize ? (numeric - model.means[index]) / model.stds[index] : numeric;
  });
  const params = model.kernelParams || {
    lengthScale: model.lengthScale,
    signalVariance: model.signalVariance,
    noiseVariance: model.noiseVariance
  };
  const targetMean = model.targetMean ?? model.yMean ?? 0;
  const targetStd = model.targetStd ?? model.yStd ?? 1;
  const kStar = model.xTrain.map((trainValues) => gprKernel(standardizedValues, trainValues, params));
  const meanModelUnits = kStar.reduce((sum, value, index) => sum + value * model.alpha[index], 0);
  const solved = solveLowerTriangular(model.cholesky, kStar);
  const priorVariance = Number(params.signalVariance) > 0 ? Number(params.signalVariance) : GPR_DEFAULTS.signalVariance;
  const varianceModelUnits = Math.max(0, priorVariance - solved.reduce((sum, value) => sum + value * value, 0));
  const outputScale = model.targetStandardized === false ? 1 : targetStd;

  return {
    predicted: model.targetStandardized === false
      ? meanModelUnits
      : targetMean + meanModelUnits * targetStd,
    uncertainty: Math.sqrt(varianceModelUnits) * outputScale,
    standardDeviation: Math.sqrt(varianceModelUnits) * outputScale
  };
}

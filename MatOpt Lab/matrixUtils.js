function choleskyDecomposition(matrix, jitter = 0) {
  const size = matrix.length;
  const lower = Array.from({ length: size }, () => Array(size).fill(0));

  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column <= row; column += 1) {
      let sum = matrix[row][column];
      if (row === column) sum += jitter;
      for (let index = 0; index < column; index += 1) {
        sum -= lower[row][index] * lower[column][index];
      }

      if (row === column) {
        if (!Number.isFinite(sum) || sum <= 0) {
          throw new Error("Matrix is not positive definite.");
        }
        lower[row][column] = Math.sqrt(sum);
      } else {
        lower[row][column] = sum / lower[column][column];
      }
    }
  }

  return lower;
}

function stableCholeskyDecomposition(matrix, baseJitter = 1e-8) {
  const jitters = [0, baseJitter, baseJitter * 10, baseJitter * 100, baseJitter * 1000, baseJitter * 10000];
  let lastError = null;

  for (const jitter of jitters) {
    try {
      return {
        lower: choleskyDecomposition(matrix, jitter),
        jitter
      };
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Matrix is not positive definite.");
}

function solveLowerTriangular(lower, rhs) {
  const result = Array(rhs.length).fill(0);
  for (let row = 0; row < lower.length; row += 1) {
    let sum = rhs[row];
    for (let column = 0; column < row; column += 1) {
      sum -= lower[row][column] * result[column];
    }
    result[row] = sum / lower[row][row];
  }
  return result;
}

function solveUpperFromLower(lower, rhs) {
  const result = Array(rhs.length).fill(0);
  for (let row = lower.length - 1; row >= 0; row -= 1) {
    let sum = rhs[row];
    for (let column = row + 1; column < lower.length; column += 1) {
      sum -= lower[column][row] * result[column];
    }
    result[row] = sum / lower[row][row];
  }
  return result;
}

function solveCholesky(lower, rhs) {
  return solveUpperFromLower(lower, solveLowerTriangular(lower, rhs));
}

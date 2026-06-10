export type Row = Record<string, string | number>;

/**
 * Parses values to numeric types or drops non-parseable entries
 */
export function toNumbers(arr: any[]): number[] {
  return arr
    .map(v => {
      if (typeof v === 'number') return v;
      if (typeof v === 'string') {
        const p = parseFloat(v.replace(/,/g, '.').trim());
        return isNaN(p) ? null : p;
      }
      return null;
    })
    .filter((v): v is number => v !== null);
}

export function mean(arr: number[]): number {
  if (arr.length === 0) return 0;
  return arr.reduce((s, x) => s + x, 0) / arr.length;
}

export function std(arr: number[]): number {
  if (arr.length <= 1) return 0;
  const avg = mean(arr);
  const variance = arr.reduce((s, x) => s + Math.pow(x - avg, 2), 0) / (arr.length - 1);
  return Math.sqrt(variance);
}

/**
 * Pearson Product-Moment Correlation (r) between X and Y
 */
export function pearson(xs: number[], ys: number[]): number {
  const n = Math.min(xs.length, ys.length);
  if (n <= 1) return 0;

  const meanX = mean(xs.slice(0, n));
  const meanY = mean(ys.slice(0, n));

  let num = 0;
  let denX = 0;
  let denY = 0;

  for (let i = 0; i < n; i++) {
    const diffX = xs[i] - meanX;
    const diffY = ys[i] - meanY;
    num += diffX * diffY;
    denX += diffX * diffX;
    denY += diffY * diffY;
  }

  if (denX === 0 || denY === 0) return 0;
  return num / Math.sqrt(denX * denY);
}

/**
 * Simple Linear Regression Y = a + bX
 */
export function linearRegression(xs: number[], ys: number[]): { slope: number; intercept: number; r2: number } {
  const n = Math.min(xs.length, ys.length);
  if (n <= 1) return { slope: 0, intercept: 0, r2: 0 };

  const r = pearson(xs, ys);
  const stdX = std(xs);
  const stdY = std(ys);

  const slope = stdX === 0 ? 0 : r * (stdY / stdX);
  const intercept = mean(ys.slice(0, n)) - slope * mean(xs.slice(0, n));
  const r2 = Math.pow(r, 2);

  return { slope, intercept, r2 };
}

/**
 * Cronbach's Alpha for instrument reliability
 * Formula: alpha = (k / (k - 1)) * (1 - sum(var_i) / var_total)
 * where items is an array of questions, each with an array of user scores.
 */
export function cronbachAlpha(items: number[][]): number {
  const k = items.length;
  if (k <= 1) return 0;

  // Calculate individual variances
  const itemVars = items.map(col => {
    const s = std(col);
    return Math.pow(s, 2);
  });
  const sumItemVars = itemVars.reduce((a, b) => a + b, 0);

  // Calculate total scores per observer
  const numObservers = items[0].length;
  const totalScores: number[] = [];
  for (let obs = 0; obs < numObservers; obs++) {
    let sum = 0;
    for (let item = 0; item < k; item++) {
      sum += items[item][obs] || 0;
    }
    totalScores.push(sum);
  }

  const totalsVar = Math.pow(std(totalScores), 2);
  if (totalsVar === 0) return 0;

  return (k / (k - 1)) * (1 - sumItemVars / totalsVar);
}

/**
 * Multiple Linear Regression using simple Least Squares approximation.
 * Y = b0 + b1*X1 + b2*X2 + ...
 * For stability and ease, we perform standard Gradient Descent or basic matrix solve.
 * Here we use an elegant, stable multi-variable gradient descent since matrix inverse in JS is heavy.
 */
export function multipleRegression(X: number[][], y: number[]): { coefficients: number[]; r2: number } {
  const n = X.length;
  if (n === 0) return { coefficients: [0], r2: 0 };
  const numFeatures = X[0].length;
  
  // Coefficients includes the intercept b0 at index 0, followed by b1, b2, ...
  const b = new Array(numFeatures + 1).fill(0);
  
  // Run simple gradient descent for 1200 epochs
  const lr = 0.01;
  const epochs = 1200;
  
  // Normalize features to prevent divergence
  const means = X[0].map((_, colIndex) => mean(X.map(row => row[colIndex])));
  const stds = X[0].map((_, colIndex) => {
    const s = std(X.map(row => row[colIndex]));
    return s === 0 ? 1 : s;
  });

  const normalizedX = X.map(row => 
    row.map((val, j) => (val - means[j]) / stds[j])
  );

  for (let e = 0; e < epochs; e++) {
    const db = new Array(numFeatures + 1).fill(0);
    for (let i = 0; i < n; i++) {
      let pred = b[0];
      for (let j = 0; j < numFeatures; j++) {
        pred += b[j + 1] * normalizedX[i][j];
      }
      const err = pred - y[i];
      db[0] += err;
      for (let j = 0; j < numFeatures; j++) {
        db[j + 1] += err * normalizedX[i][j];
      }
    }
    
    for (let j = 0; j <= numFeatures; j++) {
      b[j] -= (lr * db[j]) / n;
    }
  }

  // Translate back coefficients to unnormalized scale
  const finalCoefficients = new Array(numFeatures + 1).fill(0);
  // Intercept adjustment
  let b0 = b[0];
  for (let j = 0; j < numFeatures; j++) {
    b0 -= (b[j + 1] * means[j]) / stds[j];
    finalCoefficients[j + 1] = b[j + 1] / stds[j];
  }
  finalCoefficients[0] = b0;

  // Calculate R2
  const meanY = mean(y);
  let ssTot = 0;
  let ssRes = 0;
  for (let i = 0; i < n; i++) {
    ssTot += Math.pow(y[i] - meanY, 2);
    let pred = finalCoefficients[0];
    for (let j = 0; j < numFeatures; j++) {
      pred += finalCoefficients[j + 1] * X[i][j];
    }
    ssRes += Math.pow(y[i] - pred, 2);
  }

  const r2 = ssTot === 0 ? 1 : 1 - ssRes / ssTot;

  return { coefficients: finalCoefficients, r2: isNaN(r2) ? 0 : r2 };
}

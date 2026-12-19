/**
 * Numerical Hessian matrix (second derivatives).
 *
 * Replaces `nlm(..., hessian = TRUE)` and `numDeriv::hessian()`. The inverse
 * of the Hessian of the negative log-likelihood at the maximum likelihood
 * estimate gives the variance–covariance matrix of the parameters, from which
 * we get standard errors.
 *
 * Method: central differences, improved by Richardson extrapolation (as
 * numDeriv does). Central differences with step h have an error of about
 * c·h². Computing with steps h and h/2 and combining them as
 * (4·H(h/2) − H(h)) / 3 cancels that error term, which matters when a
 * parameter is large compared with how quickly the likelihood changes
 * (e.g. a location of 100 000 with a scale of 100).
 */

/** Central-difference Hessian with step sizes `h`. */
function centralDifferences(f: (x: number[]) => number, x: number[], h: number[]): number[][] {
  const n = x.length;
  const shifted = (steps: [number, number][]) => {
    const y = [...x];
    for (const [i, s] of steps) y[i] += s * h[i];
    return f(y);
  };

  const fx = f(x);
  const H: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let i = 0; i < n; i++) {
    H[i][i] = (shifted([[i, 1]]) - 2 * fx + shifted([[i, -1]])) / (h[i] * h[i]);
    for (let j = 0; j < i; j++) {
      const value =
        (shifted([[i, 1], [j, 1]]) -
          shifted([[i, 1], [j, -1]]) -
          shifted([[i, -1], [j, 1]]) +
          shifted([[i, -1], [j, -1]])) /
        (4 * h[i] * h[j]);
      H[i][j] = value;
      H[j][i] = value;
    }
  }
  return H;
}

export function hessian(f: (x: number[]) => number, x: number[]): number[][] {
  const h = x.map((xi) => 1e-4 * Math.max(1, Math.abs(xi)));
  const coarse = centralDifferences(f, x, h);
  const fine = centralDifferences(f, x, h.map((hi) => hi / 2));
  return fine.map((row, i) => row.map((value, j) => (4 * value - coarse[i][j]) / 3));
}

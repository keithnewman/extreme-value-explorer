/**
 * Nelder–Mead simplex minimisation.
 *
 * Replaces R's `nlm()` for fitting models by maximum likelihood (we minimise
 * the negative log-likelihood). It needs no derivatives, and copes with
 * functions that return `Infinity` for invalid parameter values.
 *
 * Algorithm: Nelder & Mead (1965), with the standard coefficients
 * (reflection 1, expansion 2, contraction 0.5, shrink 0.5).
 */

export interface MinimiseResult {
  /** Parameter values at the minimum. */
  x: number[];
  /** Function value at the minimum. */
  value: number;
  iterations: number;
  converged: boolean;
}

export interface NelderMeadOptions {
  /** Stop when function values across the simplex differ by less than this. */
  fTol?: number;
  /** Stop when the simplex is smaller than this (relative to the parameters). */
  xTol?: number;
  maxIterations?: number;
}

type Vertex = { x: number[]; value: number };

export function nelderMead(
  f: (x: number[]) => number,
  start: number[],
  { fTol = 1e-12, xTol = 1e-10, maxIterations = 5000 }: NelderMeadOptions = {},
): MinimiseResult {
  const n = start.length;
  const evaluate = (x: number[]): Vertex => {
    const value = f(x);
    return { x, value: Number.isNaN(value) ? Infinity : value };
  };

  // Initial simplex: the start point, plus one point per parameter nudged by 5%.
  let simplex: Vertex[] = [evaluate(start)];
  for (let i = 0; i < n; i++) {
    const x = [...start];
    x[i] = x[i] !== 0 ? x[i] * 1.05 : 0.00025;
    simplex.push(evaluate(x));
  }

  // Point on the line from `from` through `to`, at distance t × (to − from).
  const along = (from: number[], to: number[], t: number) =>
    from.map((fi, i) => fi + t * (to[i] - fi));

  let iterations = 0;
  let converged = false;

  while (iterations < maxIterations) {
    iterations++;
    simplex.sort((a, b) => a.value - b.value);
    const best = simplex[0];
    const worst = simplex[n];
    const secondWorst = simplex[n - 1];

    // Converged when the simplex is both flat and small.
    const fSpread = Math.abs(worst.value - best.value);
    const xSpread = Math.max(
      ...simplex.slice(1).flatMap((v) =>
        v.x.map((xi, i) => Math.abs(xi - best.x[i]) / Math.max(1, Math.abs(best.x[i]))),
      ),
    );
    if (fSpread <= fTol * Math.max(1, Math.abs(best.value)) && xSpread <= xTol) {
      converged = true;
      break;
    }

    // Centroid of every point except the worst.
    const centroid = Array.from({ length: n }, (_, i) =>
      simplex.slice(0, n).reduce((sum, v) => sum + v.x[i], 0) / n,
    );

    const reflected = evaluate(along(centroid, worst.x, -1));

    if (reflected.value < best.value) {
      const expanded = evaluate(along(centroid, worst.x, -2));
      simplex[n] = expanded.value < reflected.value ? expanded : reflected;
    } else if (reflected.value < secondWorst.value) {
      simplex[n] = reflected;
    } else {
      // Contract towards the better of the worst and reflected points.
      const outside = reflected.value < worst.value;
      const contracted = evaluate(along(centroid, worst.x, outside ? -0.5 : 0.5));
      if (contracted.value < Math.min(worst.value, reflected.value)) {
        simplex[n] = contracted;
      } else {
        // Shrink every point towards the best one.
        simplex = [best, ...simplex.slice(1).map((v) => evaluate(along(best.x, v.x, 0.5)))];
      }
    }
  }

  simplex.sort((a, b) => a.value - b.value);
  return { x: simplex[0].x, value: simplex[0].value, iterations, converged };
}

/**
 * Minimise with Nelder–Mead, then restart from the answer.
 *
 * A restart rebuilds a fresh simplex around the solution, which guards against
 * the simplex collapsing early and gives a more precise minimum.
 */
export function minimise(
  f: (x: number[]) => number,
  start: number[],
  options?: NelderMeadOptions,
): MinimiseResult {
  const first = nelderMead(f, start, options);
  const second = nelderMead(f, first.x, options);
  return { ...second, iterations: first.iterations + second.iterations };
}

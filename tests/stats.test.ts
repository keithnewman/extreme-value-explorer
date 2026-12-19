import { describe, expect, it } from 'vitest';
import { mean, nclassFD, quantile, sd, seqBy } from '../src/lib/stats/describe';
import { pretty } from '../src/lib/stats/pretty';
import { hessian } from '../src/lib/stats/hessian';
import { inverse, quadraticForm } from '../src/lib/stats/linalg';
import { minimise } from '../src/lib/stats/nelderMead';
import { lgamma, normalCdf, normalQuantile } from '../src/lib/stats/distributions';
import { gammaCdf, gammaQuantile, gammaUpperTail } from '../src/lib/stats/gamma';
import { fixtures, special } from './fixtures';

describe('Nelder–Mead', () => {
  it('finds the minimum of a quadratic', () => {
    const f = ([x, y]: number[]) => (x - 3) ** 2 + 2 * (y + 1) ** 2;
    const result = minimise(f, [0, 0]);
    expect(result.converged).toBe(true);
    expect(result.x[0]).toBeCloseTo(3, 6);
    expect(result.x[1]).toBeCloseTo(-1, 6);
  });

  it('finds the minimum of the Rosenbrock function', () => {
    const f = ([x, y]: number[]) => 100 * (y - x * x) ** 2 + (1 - x) ** 2;
    const result = minimise(f, [-1.2, 1]);
    expect(result.x[0]).toBeCloseTo(1, 4);
    expect(result.x[1]).toBeCloseTo(1, 4);
  });

  it('avoids regions where the function is Infinity', () => {
    const f = ([x]: number[]) => (x <= 0 ? Infinity : x - Math.log(x)); // minimum at x = 1
    expect(minimise(f, [5]).x[0]).toBeCloseTo(1, 6);
  });
});

describe('hessian', () => {
  it('is exact for a quadratic', () => {
    const f = ([x, y]: number[]) => 3 * x * x + 2 * x * y + 5 * y * y;
    const h = hessian(f, [1.5, -2]);
    expect(h[0][0]).toBeCloseTo(6, 4);
    expect(h[0][1]).toBeCloseTo(2, 4);
    expect(h[1][0]).toBeCloseTo(2, 4);
    expect(h[1][1]).toBeCloseTo(10, 4);
  });
});

describe('linear algebra', () => {
  it('inverts a matrix and computes quadratic forms', () => {
    const m = inverse([
      [4, 1],
      [1, 3],
    ]);
    expect(m[0][0]).toBeCloseTo(3 / 11, 10);
    expect(m[0][1]).toBeCloseTo(-1 / 11, 10);
    expect(quadraticForm([1, 2], [[1, 0], [0, 1]])).toBe(5);
  });
});

describe('seqBy', () => {
  it('avoids floating-point drift', () => {
    expect(seqBy(0.1, 0.5, 0.1)).toEqual([0.1, 0.2, 0.3, 0.4, 0.5]);
    expect(seqBy(-10, 20, 10)).toEqual([-10, 0, 10, 20]);
  });
});

describe.each(fixtures)('descriptive statistics match R for $id', (fx) => {
  const x = fx.dataset.values;

  it('mean, sd and quantiles', () => {
    expect(mean(x)).toBeCloseTo(fx.dataset.mean, 8);
    expect(sd(x)).toBeCloseTo(fx.dataset.sd, 8);
    [0, 0.25, 0.5, 0.75, 1].forEach((p, i) => {
      expect(quantile(x, p)).toBeCloseTo(fx.dataset.quantiles[i], 8);
    });
  });

  it('Freedman–Diaconis bin count', () => {
    expect(nclassFD(x)).toBe(fx.dataset.nclassFD);
  });

  it('pretty breaks', () => {
    expect(pretty(x, 2 * fx.dataset.nclassFD)).toEqual(fx.dataset.pretty);
  });
});

describe('special functions match R', () => {
  it.each(special.gamma)('gamma CDF, shape $shape, x $x', ({ shape, x, upper, lower, lgamma: lg }) => {
    // For huge shapes, e^(-x) x^a / Γ(a) has rounding error around 1e-10
    // (its exponent's terms are each about 3 million); harmless at 4 d.p.
    const tol = shape > 1e5 ? 1e-8 : 1e-10;
    expect(Math.abs(gammaUpperTail(x, shape, 1) - upper)).toBeLessThan(tol);
    expect(Math.abs(gammaCdf(x, shape, 1) - lower)).toBeLessThan(tol);
    expect(Math.abs(lgamma(shape) - lg) / Math.max(1, Math.abs(lg))).toBeLessThan(1e-14);
  });

  it.each(special.gammaQuantile)('gamma quantile, shape $shape, p $p', ({ shape, p, q }) => {
    expect(Math.abs(gammaQuantile(p, shape, 1) - q) / q).toBeLessThan(1e-9);
  });

  it.each(special.normal)('normal quantile and CDF, p $p', ({ p, q, cdf }) => {
    expect(normalQuantile(p, 0, 1)).toBeCloseTo(q, 12);
    expect(normalCdf(q, 0, 1)).toBeCloseTo(cdf, 12);
  });
});

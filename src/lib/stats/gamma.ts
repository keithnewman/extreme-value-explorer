/**
 * The gamma distribution's CDF and quantile function.
 *
 * Hand-written because stdlib's versions lose accuracy (errors above 0.01)
 * once the shape parameter reaches about 1000, which happens for data whose
 * mean is more than about 30 standard deviations from zero.
 *
 * Method: the regularised incomplete gamma function by its power series
 * (when x < a + 1) or continued fraction (otherwise), as in Numerical Recipes
 * (Press et al., 2007, section 6.2). Checked against R's pgamma() in the tests.
 */
import { lgamma } from './distributions';

const EPS = 1e-15;
const TINY = 1e-300;
const MAX_ITERATIONS = 100_000;

/** e^(−x) xᵃ / Γ(a), computed on the log scale to avoid overflow. */
const prefactor = (a: number, x: number) => Math.exp(-x + a * Math.log(x) - lgamma(a));

/** Lower regularised gamma P(a, x) by its series. Use when x < a + 1. */
function lowerBySeries(a: number, x: number): number {
  let term = 1 / a;
  let sum = term;
  for (let n = 1; n < MAX_ITERATIONS; n++) {
    term *= x / (a + n);
    sum += term;
    if (Math.abs(term) < Math.abs(sum) * EPS) break;
  }
  return sum * prefactor(a, x);
}

/** Upper regularised gamma Q(a, x) by its continued fraction (Lentz's method). Use when x ≥ a + 1. */
function upperByContinuedFraction(a: number, x: number): number {
  let b = x + 1 - a;
  let c = 1 / TINY;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i < MAX_ITERATIONS; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < TINY) d = TINY;
    c = b + an / c;
    if (Math.abs(c) < TINY) c = TINY;
    d = 1 / d;
    const delta = d * c;
    h *= delta;
    if (Math.abs(delta - 1) < EPS) break;
  }
  return prefactor(a, x) * h;
}

/** Pr(X > x) for X ~ Gamma(shape, rate). R: `pgamma(x, shape, rate, lower.tail = FALSE)`. */
export function gammaUpperTail(x: number, shape: number, rate: number): number {
  const z = x * rate;
  if (z <= 0) return 1;
  return z < shape + 1 ? 1 - lowerBySeries(shape, z) : upperByContinuedFraction(shape, z);
}

/** Pr(X ≤ x) for X ~ Gamma(shape, rate). R: `pgamma(x, shape, rate)`. */
export function gammaCdf(x: number, shape: number, rate: number): number {
  const z = x * rate;
  if (z <= 0) return 0;
  return z < shape + 1 ? lowerBySeries(shape, z) : 1 - upperByContinuedFraction(shape, z);
}

/**
 * The value x with Pr(X ≤ x) = p, for X ~ Gamma(shape, rate), found by
 * bisection. R: `qgamma(p, shape, rate)`.
 */
export function gammaQuantile(p: number, shape: number, rate: number): number {
  if (p <= 0) return 0;
  if (p >= 1) return Infinity;
  // Bracket the answer: start at the mean and step outwards in standard deviations.
  const mean = shape / rate;
  const sd = Math.sqrt(shape) / rate;
  let lo = 0;
  let hi = mean + sd;
  while (gammaCdf(hi, shape, rate) < p) hi += 10 * sd;
  for (let i = 0; i < 200 && hi - lo > EPS * hi; i++) {
    const mid = (lo + hi) / 2;
    if (gammaCdf(mid, shape, rate) < p) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

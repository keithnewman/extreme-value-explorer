/**
 * Descriptive statistics matching the R functions the original app used.
 * Built on d3-array.
 */
import {
  deviation,
  mean as d3mean,
  quantile as d3quantile,
  thresholdFreedmanDiaconis,
} from 'd3-array';

export function mean(x: readonly number[]): number {
  return d3mean(x) ?? NaN;
}

/** Sample standard deviation (n − 1 denominator), like R's `sd()`. */
export function sd(x: readonly number[]): number {
  return deviation(x) ?? NaN;
}

/** Quantile using R's default (type 7) method. `p` is between 0 and 1. */
export function quantile(x: readonly number[], p: number): number {
  return d3quantile(x, p) ?? NaN;
}

/** Number of histogram bins by the Freedman–Diaconis rule, like R's `nclass.FD()`. */
export function nclassFD(x: readonly number[]): number {
  const min = Math.min(...x);
  const max = Math.max(...x);
  return Math.max(1, thresholdFreedmanDiaconis(x, min, max));
}

/**
 * The sequence start, start + step, … up to stop, avoiding floating-point
 * drift (so 0.1 steps give 0.3, not 0.30000000000000004).
 */
export function seqBy(start: number, stop: number, step: number): number[] {
  // Work in whole multiples of the step, as d3's ticks() does.
  const inverse = step < 1 ? Math.round(1 / step) : 0;
  const toValue = (k: number) => (inverse ? k / inverse : k * step);
  const first = inverse ? Math.round(start * inverse) : Math.round(start / step);
  const last = inverse ? Math.round(stop * inverse) : Math.round(stop / step);
  const out: number[] = [];
  for (let k = first; k <= last; k++) out.push(toValue(k));
  return out;
}

/**
 * Special functions that are hard to get right by hand, from stdlib.
 * (The gamma distribution's CDF and quantile are in gamma.ts.)
 */
import gammalnImpl from '@stdlib/math-base-special-gammaln';
import trigammaImpl from '@stdlib/math-base-special-trigamma';
import normalCdfImpl from '@stdlib/stats-base-dists-normal-cdf';
import normalQuantileImpl from '@stdlib/stats-base-dists-normal-quantile';

/** log Γ(x). R: `lgamma(x)`. */
export const lgamma = (x: number): number => gammalnImpl(x);

/** ψ′(x), the second derivative of log Γ(x). R: `trigamma(x)`. */
export const trigamma = (x: number): number => trigammaImpl(x);

/** Φ((x − μ)/σ). R: `pnorm(x, mean, sd)`. */
export const normalCdf = (x: number, mean: number, sd: number): number =>
  normalCdfImpl(x, mean, sd);

/** Φ⁻¹(p)·σ + μ. R: `qnorm(p, mean, sd)`. */
export const normalQuantile = (p: number, mean: number, sd: number): number =>
  normalQuantileImpl(p, mean, sd);

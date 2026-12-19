/** Generalised Extreme Value (GEV) model. Port of `R/GEV.R`. */
import { mean, sd } from '../stats/describe';
import { quadraticForm } from '../stats/linalg';
import { EVModel, type Parameter } from './EVModel';
import { fixed, minus, plus } from './latex';

/** Treat a shape parameter this close to 0 as exactly 0 (the Gumbel case). */
const XI_ZERO = Math.sqrt(Number.EPSILON);

export class GEV extends EVModel {
  get id() {
    return 'gev';
  }
  get name() {
    return 'Generalised Extreme Value';
  }
  get parameters(): Parameter[] {
    return [
      { symbol: '\\mu', name: 'location' },
      { symbol: '\\sigma', name: 'scale' },
      { symbol: '\\xi', name: 'shape' },
    ];
  }

  protected initialTheta() {
    return [mean(this.data.values), sd(this.data.values), 0.1];
  }

  logLikelihood([mu, sigma, xi]: number[]) {
    if (sigma < XI_ZERO) return -Infinity;
    const n = this.data.n;
    let ll = -n * Math.log(sigma);

    if (Math.abs(xi) < XI_ZERO) {
      // Gumbel limit as ξ → 0
      for (const x of this.data.values) {
        const z = (x - mu) / sigma;
        ll -= z + Math.exp(-z);
      }
      return ll;
    }

    for (const x of this.data.values) {
      const t = 1 + (xi * (x - mu)) / sigma;
      if (t < XI_ZERO) return -Infinity; // outside the distribution's range
      ll -= (1 / xi + 1) * Math.log(t) + Math.pow(t, -1 / xi);
    }
    return ll;
  }

  exceedanceProb(x: number) {
    const [mu, sigma, xi] = this.theta;
    const t = 1 + (xi * (x - mu)) / sigma;
    // Beyond the end of the distribution's range the probability is 0 or 1.
    if (t <= 0) return xi > 0 ? 1 : 0;
    return 1 - Math.exp(-Math.pow(t, -1 / xi));
  }

  returnLevel(r: number) {
    const [mu, sigma, xi] = this.theta;
    return mu + (sigma / xi) * (Math.pow(Math.log(r / (r - 1)), -xi) - 1);
  }

  get hasReturnLevelSE() {
    return true;
  }

  /** Delta method (Coles, 2001, section 3.3.3). */
  returnLevelSE(r: number) {
    const covariance = this.covariance;
    if (!covariance) return null;
    const [, sigma, xi] = this.theta;
    const y = -Math.log(1 - 1 / r);
    const yxi = Math.pow(y, -xi);
    const gradient = [
      1,
      -(1 / xi) * (1 - yxi),
      sigma * Math.pow(xi, -2) * (1 - yxi) - (sigma / xi) * yxi * Math.log(y),
    ];
    return Math.sqrt(quadraticForm(gradient, covariance));
  }

  get formulaLatex() {
    return (
      '\\Pr(X>x) = 1-\\exp\\left\\{-\\left[1+\\xi\\left(\\frac{x-\\mu}{\\sigma}\\right)' +
      '\\right]^{-\\frac{1}{\\xi}}\\right\\}'
    );
  }

  probabilityLatex(x: number) {
    const [mu, sigma, xi] = this.theta;
    return (
      `\\Pr(X>${fixed(x, 2)}) = 1-\\exp\\left\\{-\\left[1 ${plus(xi, 3)}` +
      `\\left(\\frac{${fixed(x, 2)} ${minus(mu, 3)}}{${fixed(sigma, 3)}}\\right)` +
      `\\right]^{-\\frac{1}{${fixed(xi, 3)}}}\\right\\}`
    );
  }

  returnLevelLatex(r: number) {
    const [mu, sigma, xi] = this.theta;
    return (
      `z_{${r}} = ${fixed(mu, 3)} + \\frac{${fixed(sigma, 3)}}{${fixed(xi, 3)}}` +
      `\\left\\{\\left[\\log\\left(\\frac{${r}}{${r}-1}\\right)\\right]^{${fixed(-xi, 3)}}-1\\right\\}`
    );
  }
}

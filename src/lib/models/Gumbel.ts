/** Two-parameter Gumbel model. Port of `R/Gumbel.R`. */
import { mean, sd } from '../stats/describe';
import { quadraticForm } from '../stats/linalg';
import { EVModel, type Parameter } from './EVModel';
import { fixed, minus } from './latex';

export class Gumbel extends EVModel {
  get id() {
    return 'gumbel';
  }
  get name() {
    return 'Two-parameter Gumbel';
  }
  get parameters(): Parameter[] {
    return [
      { symbol: '\\mu', name: 'location' },
      { symbol: '\\sigma', name: 'scale' },
    ];
  }

  protected initialTheta() {
    return [mean(this.data.values), sd(this.data.values)];
  }

  logLikelihood([mu, sigma]: number[]) {
    if (sigma <= 0) return -Infinity;
    let ll = -this.data.n * Math.log(sigma);
    for (const x of this.data.values) {
      const z = (x - mu) / sigma;
      ll -= z + Math.exp(-z);
    }
    return ll;
  }

  exceedanceProb(x: number) {
    const [mu, sigma] = this.theta;
    return 1 - Math.exp(-Math.exp(-(x - mu) / sigma));
  }

  returnLevel(r: number) {
    const [mu, sigma] = this.theta;
    return mu - sigma * Math.log(-Math.log(1 - 1 / r));
  }

  get hasReturnLevelSE() {
    return true;
  }

  /** Delta method: gradient of the return level with respect to (μ, σ). */
  returnLevelSE(r: number) {
    const covariance = this.covariance;
    if (!covariance) return null;
    const gradient = [1, -Math.log(-Math.log(1 - 1 / r))];
    return Math.sqrt(quadraticForm(gradient, covariance));
  }

  get formulaLatex() {
    return '\\Pr(X>x) = 1-\\exp\\left[-\\exp\\left\\{-\\left(\\frac{x-\\mu}{\\sigma}\\right)\\right\\}\\right]';
  }

  probabilityLatex(x: number) {
    const [mu, sigma] = this.theta;
    return (
      `\\Pr(X>${fixed(x, 2)}) = 1-\\exp\\left[-\\exp\\left\\{-\\left(` +
      `\\frac{${fixed(x, 2)} ${minus(mu, 3)}}{${fixed(sigma, 3)}}\\right)\\right\\}\\right]`
    );
  }

  returnLevelLatex(r: number) {
    const [mu, sigma] = this.theta;
    return (
      `z_{${r}} = ${fixed(mu, 3)} - ${fixed(sigma, 3)}` +
      `\\log\\left[-\\log\\left(1-\\frac{1}{${r}}\\right)\\right]`
    );
  }
}

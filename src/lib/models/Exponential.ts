/** Exponential model. Port of `R/Exponential.R`. */
import { mean } from '../stats/describe';
import { EVModel, type Fit, type Parameter } from './EVModel';
import { fixed } from './latex';

export class Exponential extends EVModel {
  get id() {
    return 'exponential';
  }
  get name() {
    return 'Exponential';
  }
  get parameters(): Parameter[] {
    return [{ symbol: '\\lambda', name: 'rate' }];
  }

  protected checkData() {
    return this.data.min <= 0
      ? 'The exponential model only works when every value is greater than 0.'
      : null;
  }

  protected initialTheta() {
    return [1 / mean(this.data.values)];
  }

  /** The maximum likelihood estimate has a formula: λ = 1 / mean. */
  protected fit(): Fit {
    return { theta: this.initialTheta(), converged: true };
  }

  /** SE(λ) = λ / √n. */
  get standardErrors() {
    return [this.theta[0] / Math.sqrt(this.data.n)];
  }

  logLikelihood([lambda]: number[]) {
    if (lambda <= 0) return -Infinity;
    return this.data.n * Math.log(lambda) - lambda * this.data.values.reduce((a, b) => a + b, 0);
  }

  exceedanceProb(x: number) {
    return x <= 0 ? 1 : Math.exp(-this.theta[0] * x);
  }

  returnLevel(r: number) {
    return Math.log(r) / this.theta[0];
  }

  get hasReturnLevelSE() {
    return true;
  }

  /** Delta method: z = log(r)/λ, so SE(z) = log(r)/λ² × SE(λ) = log(r) / (λ√n). */
  returnLevelSE(r: number) {
    return Math.log(r) / (this.theta[0] * Math.sqrt(this.data.n));
  }

  get formulaLatex() {
    return '\\Pr(X>x) = \\exp(-\\lambda x)';
  }

  probabilityLatex(x: number) {
    return `\\Pr(X>${fixed(x, 2)}) = \\exp(-${fixed(this.theta[0], 3)}\\times ${fixed(x, 2)})`;
  }

  returnLevelLatex(r: number) {
    return `z_{${r}} = \\frac{\\log(${r})}{${fixed(this.theta[0], 3)}}`;
  }
}

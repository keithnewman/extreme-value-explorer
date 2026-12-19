/** Normal model. Port of `R/Normal.R`. */
import { mean, sd } from '../stats/describe';
import { normalCdf, normalQuantile } from '../stats/distributions';
import { quadraticForm } from '../stats/linalg';
import { EVModel, type Fit, type Parameter } from './EVModel';
import { fixed, minus } from './latex';

const LOG_SQRT_2PI = 0.5 * Math.log(2 * Math.PI);

export class Normal extends EVModel {
  get id() {
    return 'normal';
  }
  get name() {
    return 'Normal';
  }
  get parameters(): Parameter[] {
    return [
      { symbol: '\\mu', name: 'mean' },
      { symbol: '\\sigma', name: 'standard deviation' },
    ];
  }

  protected initialTheta() {
    return [mean(this.data.values), sd(this.data.values)];
  }

  /** No search needed: use the sample mean and standard deviation, as the R app did. */
  protected fit(): Fit {
    return { theta: this.initialTheta(), converged: true };
  }

  logLikelihood([mu, sigma]: number[]) {
    if (sigma <= 0) return -Infinity;
    let ll = 0;
    for (const x of this.data.values) {
      const z = (x - mu) / sigma;
      ll -= LOG_SQRT_2PI + Math.log(sigma) + 0.5 * z * z;
    }
    return ll;
  }

  exceedanceProb(x: number) {
    const [mu, sigma] = this.theta;
    return 1 - normalCdf(x, mu, sigma);
  }

  returnLevel(r: number) {
    const [mu, sigma] = this.theta;
    return normalQuantile(1 - 1 / r, mu, sigma);
  }

  get hasReturnLevelSE() {
    return true;
  }

  /** Delta method: z = μ + σ Φ⁻¹(1 − 1/r), so the gradient is (1, Φ⁻¹(1 − 1/r)). */
  returnLevelSE(r: number) {
    const covariance = this.covariance;
    if (!covariance) return null;
    const gradient = [1, normalQuantile(1 - 1 / r, 0, 1)];
    return Math.sqrt(quadraticForm(gradient, covariance));
  }

  get formulaLatex() {
    return (
      '\\Pr(X>x) = 1-\\Phi\\left(\\frac{x-\\mu}{\\sigma}\\right)' +
      '=\\frac{1}{\\sqrt{2\\pi}}\\int_{\\frac{x-\\mu}{\\sigma}}^{\\infty}' +
      '\\exp\\left(-\\frac{t^2}{2}\\right)\\,dt'
    );
  }

  probabilityLatex(x: number) {
    const [mu, sigma] = this.theta;
    return (
      `\\Pr(X>${fixed(x, 2)}) = 1-\\Phi\\left(` +
      `\\frac{${fixed(x, 2)} ${minus(mu, 3)}}{${fixed(sigma, 3)}}\\right)`
    );
  }

  returnLevelLatex(r: number) {
    const [mu, sigma] = this.theta;
    return `z_{${r}} = ${fixed(mu, 3)} + ${fixed(sigma, 3)}\\times\\Phi^{-1}\\left(1-\\frac{1}{${r}}\\right)`;
  }
}

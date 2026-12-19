/** Gamma model (shape α, rate β). Port of `R/Gamma.R`. */
import { mean, sd } from '../stats/describe';
import { lgamma, trigamma } from '../stats/distributions';
import { gammaQuantile, gammaUpperTail } from '../stats/gamma';
import { minimise } from '../stats/nelderMead';
import { EVModel, type Fit, type Parameter } from './EVModel';
import { fixed } from './latex';

export class Gamma extends EVModel {
  get id() {
    return 'gamma';
  }
  get name() {
    return 'Gamma';
  }
  get parameters(): Parameter[] {
    return [
      { symbol: '\\alpha', name: 'shape' },
      { symbol: '\\beta', name: 'rate' },
    ];
  }

  protected checkData() {
    return this.data.min <= 0
      ? 'The gamma model only works when every value is greater than 0.'
      : null;
  }

  /** Start from the method-of-moments estimates. */
  protected initialTheta() {
    const m = mean(this.data.values);
    const s = sd(this.data.values);
    return [(m * m) / (s * s), m / (s * s)];
  }

  /**
   * For any shape α, the best rate is β = α / mean. So we only need to search
   * over α (on a log scale, which keeps it positive), then set β. Searching
   * over α and β together is slow when α is large, because the likelihood
   * has a long narrow ridge along β = α / mean.
   */
  protected fit(): Fit {
    const m = mean(this.data.values);
    const profile = ([logAlpha]: number[]) => {
      const alpha = Math.exp(logAlpha);
      return this.negLogLik([alpha, alpha / m]);
    };
    const result = minimise(profile, [Math.log(this.initialTheta()[0])]);
    const alpha = Math.exp(result.x[0]);
    return {
      theta: [alpha, alpha / m],
      converged: result.converged && Number.isFinite(result.value),
    };
  }

  /**
   * The variance–covariance matrix from the exact Hessian,
   * n·[ψ′(α), −1/β; −1/β, α/β²], inverted by hand. A numerical Hessian isn't
   * accurate enough here: when α is large the matrix is nearly singular,
   * because α·ψ′(α) − 1 ≈ 1/(2α) is tiny.
   */
  protected get covariance() {
    const [alpha, beta] = this.theta;
    const n = this.data.n;
    const k = n * (alpha * trigamma(alpha) - 1);
    const covAB = beta / k;
    return [
      [alpha / k, covAB],
      [covAB, (beta * beta * trigamma(alpha)) / k],
    ];
  }

  logLikelihood([alpha, beta]: number[]) {
    if (alpha <= 0 || beta <= 0) return -Infinity;
    const n = this.data.n;
    const sumX = this.data.values.reduce((a, b) => a + b, 0);
    const sumLogX = this.data.values.reduce((a, b) => a + Math.log(b), 0);
    return n * alpha * Math.log(beta) - n * lgamma(alpha) + (alpha - 1) * sumLogX - beta * sumX;
  }

  exceedanceProb(x: number) {
    const [alpha, beta] = this.theta;
    return gammaUpperTail(x, alpha, beta);
  }

  returnLevel(r: number) {
    const [alpha, beta] = this.theta;
    return gammaQuantile(1 - 1 / r, alpha, beta);
  }

  get formulaLatex() {
    return (
      '\\Pr(X>x) = \\frac{\\beta^{\\alpha}}{\\Gamma(\\alpha)}' +
      '\\int_{x}^{\\infty} t^{\\alpha-1}\\exp(-\\beta t)\\,dt'
    );
  }

  probabilityLatex(x: number) {
    const [alpha, beta] = this.theta;
    const a = fixed(alpha, 3);
    const b = fixed(beta, 3);
    return (
      `\\Pr(X>${fixed(x, 2)}) = \\frac{${b}^{${a}}}{\\Gamma(${a})}` +
      `\\int_{${fixed(x, 2)}}^{\\infty} t^{${a}-1}\\exp(-${b}\\,t)\\,dt`
    );
  }

  returnLevelLatex(r: number) {
    const [alpha, beta] = this.theta;
    return (
      `z_{${r}} = F^{-1}\\left(1-\\frac{1}{${r}};\\ \\alpha=${fixed(alpha, 3)},\\ ` +
      `\\beta=${fixed(beta, 3)}\\right)`
    );
  }
}

/**
 * Relative frequency: estimate probabilities by counting past observations.
 * No parameters are fitted. Port of `R/RelativeFrequency.R`.
 */
import { EVModel, type Fit, type Parameter, type TableRow } from './EVModel';
import { fixed } from './latex';

export class RelativeFrequency extends EVModel {
  get id() {
    return 'relative-frequency';
  }
  get name() {
    return 'Relative Frequency';
  }
  get parameters(): Parameter[] {
    return [];
  }

  protected initialTheta() {
    return [];
  }

  protected fit(): Fit {
    return { theta: [], converged: true };
  }

  get standardErrors() {
    return null;
  }

  logLikelihood() {
    return 0;
  }

  /** How many observations are greater than `x`. */
  countExceeding(x: number): number {
    return this.data.values.filter((v) => v > x).length;
  }

  exceedanceProb(x: number) {
    return this.countExceeding(x) / this.data.n;
  }

  /**
   * The observation exceeded by about 1 in every r observations.
   * (The R version indexed the unsorted data here; this uses the sorted data.)
   */
  returnLevel(r: number) {
    const n = this.data.n;
    const index = Math.min(n - 1, Math.max(0, n - Math.ceil(n / r)));
    return this.data.sorted[index];
  }

  table(): (TableRow & { count: number })[] {
    return this.prettyBreaks().map((x) => ({
      x,
      count: this.countExceeding(x),
      probability: this.exceedanceProb(x),
    }));
  }

  /** Corner points of the step function, from the first to the last table value. */
  curve(): { x: number[]; y: number[] } {
    const breaks = this.prettyBreaks();
    const x = [breaks[0], ...this.data.sorted, breaks[breaks.length - 1]];
    return { x, y: x.map((xi) => this.exceedanceProb(xi)) };
  }

  get formulaLatex() {
    return (
      `\\Pr(X>x) = \\frac{\\text{Number of observations exceeding }x}` +
      `{\\text{Total number of observations }(n=${this.data.n})}`
    );
  }

  probabilityLatex(x: number) {
    return `\\Pr(X>${fixed(x, 2)}) = \\frac{${this.countExceeding(x)}}{${this.data.n}}`;
  }

  returnLevelLatex(r: number) {
    const n = this.data.n;
    const position = n - Math.ceil(n / r) + 1;
    return `z_{${r}} = x_{(${Math.max(1, position)})}`;
  }
}

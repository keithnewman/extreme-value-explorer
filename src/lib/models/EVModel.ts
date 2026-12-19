/**
 * Base class for the probability models. Port of the R6 `EVModel` class.
 *
 * A model is fitted to a dataset as soon as it is created. Subclasses supply
 * the log-likelihood, a starting point for the fit, the exceedance
 * probability and return level formulas, and LaTeX for showing the working.
 */
import type { Dataset } from '../data/Dataset';
import { hessian } from '../stats/hessian';
import { inverse } from '../stats/linalg';
import { minimise } from '../stats/nelderMead';
import { nclassFD, seqBy } from '../stats/describe';
import { pretty } from '../stats/pretty';

export interface Parameter {
  /** LaTeX symbol, e.g. "\\mu". */
  symbol: string;
  /** Plain-English name, e.g. "location". */
  name: string;
}

export interface Fit {
  theta: number[];
  converged: boolean;
}

export interface TableRow {
  x: number;
  probability: number;
}

export abstract class EVModel {
  readonly data: Dataset;
  /** Why the model can't be fitted to this data, or null if it was fitted. */
  readonly fitError: string | null;
  readonly theta: number[];
  readonly converged: boolean;
  /** Worked out when first needed (see `covariance`). */
  private covarianceCache: number[][] | null | undefined;

  constructor(data: Dataset) {
    this.data = data;
    this.fitError = this.checkData();
    const result: Fit = this.fitError ? { theta: [], converged: false } : this.fit();
    this.theta = result.theta;
    this.converged = result.converged;
  }

  // ----- Implemented by each model -----------------------------------------

  /** Short id used in links, e.g. "gev". */
  abstract get id(): string;
  /** Display name, e.g. "Generalised Extreme Value". */
  abstract get name(): string;
  abstract get parameters(): Parameter[];

  /** Log-likelihood of the parameters `theta`. Return -Infinity if invalid. */
  abstract logLikelihood(theta: number[]): number;
  /** Where the fitting algorithm starts searching. */
  protected abstract initialTheta(): number[];

  /** Pr(X > x): the probability of exceeding `x` in one time period. */
  abstract exceedanceProb(x: number): number;
  /** The value exceeded on average once every `r` time periods. */
  abstract returnLevel(r: number): number;

  /** LaTeX for Pr(X > x) in terms of the parameters. */
  abstract get formulaLatex(): string;
  /** LaTeX for Pr(X > x) with the fitted values and `x` filled in (no result). */
  abstract probabilityLatex(x: number): string;
  /** LaTeX for the return level with the fitted values filled in (no result). */
  abstract returnLevelLatex(r: number): string;

  // ----- Defaults that some models override ---------------------------------

  /** A reason this data is unsuitable for the model, or null if it's fine. */
  protected checkData(): string | null {
    return null;
  }

  /** Negative log-likelihood, which the fitting algorithm minimises. */
  protected negLogLik = (theta: number[]): number => {
    const ll = this.logLikelihood(theta);
    return Number.isFinite(ll) ? -ll : Infinity;
  };

  /** Maximum likelihood fit, replacing R's `nlm()`. */
  protected fit(): Fit {
    const result = minimise(this.negLogLik, this.initialTheta());
    return { theta: result.x, converged: result.converged && Number.isFinite(result.value) };
  }

  /** Standard errors of the fitted parameters, or null if they can't be found. */
  get standardErrors(): number[] | null {
    const covariance = this.covariance;
    if (!covariance) return null;
    const se = covariance.map((row, i) => Math.sqrt(row[i]));
    return se.every(Number.isFinite) ? se : null;
  }

  /** Standard error of the return level, or null if this model can't give one. */
  returnLevelSE(_r: number): number | null {
    return null;
  }

  /** Whether this model gives standard errors for its return levels. */
  get hasReturnLevelSE(): boolean {
    return false;
  }

  // ----- Shared behaviour ----------------------------------------------------

  /**
   * The variance–covariance matrix of the fitted parameters: the inverse of
   * the Hessian of the negative log-likelihood. Null if it can't be found.
   */
  protected get covariance(): number[][] | null {
    if (this.covarianceCache === undefined) {
      try {
        this.covarianceCache =
          this.fitError || this.theta.length === 0
            ? null
            : inverse(hessian(this.negLogLik, this.theta));
      } catch {
        this.covarianceCache = null;
      }
    }
    return this.covarianceCache;
  }

  /**
   * Evenly spaced values for the probability table, extending a little
   * beyond the data on each side. Port of `findPrettyBreaks()`.
   */
  prettyBreaks(): number[] {
    const x = this.data.values;
    const breaks = pretty(x, 2 * nclassFD(x));
    const step = breaks[1] - breaks[0];
    return seqBy(breaks[0] - 2 * step, breaks[breaks.length - 1] + 3 * step, step);
  }

  table(): TableRow[] {
    return this.prettyBreaks().map((x) => ({ x, probability: this.exceedanceProb(x) }));
  }

  /** About 200 points along the exceedance probability curve, for plotting. */
  curve(): { x: number[]; y: number[] } {
    const breaks = this.prettyBreaks();
    const x = pretty([breaks[0], breaks[breaks.length - 1]], 200);
    return { x, y: x.map((xi) => this.exceedanceProb(xi)) };
  }
}

/**
 * A validated set of observations (for example, annual maximum wave heights).
 * Port of the R6 `Dataset` class.
 */
import { mean, quantile, sd } from '../stats/describe';

export class DataError extends Error {}

export interface Summary {
  n: number;
  mean: number;
  sd: number;
  min: number;
  lowerQuartile: number;
  median: number;
  upperQuartile: number;
  max: number;
}

export class Dataset {
  /** Observations in the order they were given. */
  readonly values: readonly number[];
  /** Observations in ascending order. */
  readonly sorted: readonly number[];

  constructor(values: readonly number[]) {
    if (values.length < 2) {
      throw new DataError('Please provide at least 2 numbers.');
    }
    if (!values.every(Number.isFinite)) {
      throw new DataError('All values must be numbers.');
    }
    if (values.every((v) => v === values[0])) {
      throw new DataError('All the values are the same. Please provide values that vary.');
    }
    this.values = [...values];
    this.sorted = [...values].sort((a, b) => a - b);
  }

  get n(): number {
    return this.values.length;
  }

  get min(): number {
    return this.sorted[0];
  }

  get max(): number {
    return this.sorted[this.n - 1];
  }

  summary(): Summary {
    const x = this.sorted;
    return {
      n: this.n,
      mean: mean(x),
      sd: sd(x),
      min: this.min,
      lowerQuartile: quantile(x, 0.25),
      median: quantile(x, 0.5),
      upperQuartile: quantile(x, 0.75),
      max: this.max,
    };
  }
}

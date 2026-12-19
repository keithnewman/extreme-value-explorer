/** Small matrix helpers for standard errors, wrapping ml-matrix. */
import { Matrix, inverse as mlInverse } from 'ml-matrix';

/** Inverse of a square matrix (R's `solve(m)`). */
export function inverse(m: number[][]): number[][] {
  return mlInverse(new Matrix(m)).to2DArray();
}

/** Quadratic form vᵀ M v, as used by the delta method. */
export function quadraticForm(v: number[], m: number[][]): number {
  let total = 0;
  for (let i = 0; i < v.length; i++) {
    for (let j = 0; j < v.length; j++) {
      total += v[i] * m[i][j] * v[j];
    }
  }
  return total;
}

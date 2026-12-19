/** Helpers for writing numbers into LaTeX formulas. */

/** A number to a fixed number of decimal places, e.g. fixed(3.14159, 2) → "3.14". */
export function fixed(value: number, dp: number): string {
  const s = value.toFixed(dp);
  // Avoid showing "-0.000".
  return Number(s) === 0 ? (0).toFixed(dp) : s;
}

/** "+ 1.234" or "- 1.234", for writing "a + b" when b may be negative. */
export function plus(value: number, dp: number): string {
  return value < 0 ? `- ${fixed(-value, dp)}` : `+ ${fixed(value, dp)}`;
}

/** "- 1.234" or "+ 1.234", for writing "a - b" when b may be negative. */
export function minus(value: number, dp: number): string {
  return plus(-value, dp);
}

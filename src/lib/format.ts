/** Number formatting for the page text. */

/** Fixed decimal places, with thousands separators: fmt(12345.678, 2) → "12,345.68". */
export function fmt(value: number, dp: number): string {
  return value.toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp });
}

/** Up to 4 significant figures, e.g. 0.01 → "0.01", 1/3 → "0.3333". */
export function sig(value: number, digits = 4): string {
  return Number(value.toPrecision(digits)).toLocaleString('en-GB', { maximumSignificantDigits: digits });
}

/** "about a 1 in 25 chance" for a probability of 0.04. */
export function oneIn(p: number): string {
  if (p >= 1) return 'certain to happen';
  if (p <= 0) return ' considered "impossible" according to this model, since it has never been witnessed before.';
  if (p < 1e-6) return 'less than a 1 in a million chance';
  const n = 1 / p;
  const shown = n < 10 ? fmt(n, 1) : Number(n.toPrecision(2)).toLocaleString('en-GB');
  return `about a 1 in ${shown} chance`;
}

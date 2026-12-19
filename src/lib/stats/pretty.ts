/**
 * R's `pretty()`: about `n` + 1 equally spaced "round" values (steps of 1, 2
 * or 5 × a power of 10) that cover the range of `x`.
 *
 * A port of R_pretty() in R's src/appl/pretty.c (GPL ≥ 2, R Core Team), with
 * R's default settings (high.u.bias = 1.5, u5.bias = 0.5 + 1.5 × high.u.bias,
 * min.n = n %/% 3). d3's ticks() picks different steps, which is why this
 * is ported rather than taken from a library.
 */
export function pretty(x: readonly number[], n = 5): number[] {
  const lo = Math.min(...x);
  const hi = Math.max(...x);
  const minN = Math.floor(n / 3);
  const h = 1.5; // high.u.bias: prefer larger steps
  const h5 = 0.5 + 1.5 * h; // u5.bias: preference for steps of 5
  const dx = hi - lo;

  // Cell size: the range divided by n, or something sensible for a tiny range.
  let cell = Math.max(Math.abs(lo), Math.abs(hi));
  const U = (1 + (h5 >= 1.5 * h + 0.5 ? 1 / (1 + h) : 1.5 / (1 + h5))) * Math.max(1, n) * Number.EPSILON;
  const small = dx < cell * U * 3;
  if (dx === 0 && hi === 0) {
    cell = 1;
  } else if (small) {
    if (cell > 10) cell = 9 + cell / 10;
    cell *= 0.75; // shrink.sml
    if (minN > 1) cell /= minN;
  } else {
    cell = dx;
    if (n > 1) cell /= n;
  }

  // Round the cell size up to 1, 2, 5 or 10 × a power of 10.
  const base = Math.pow(10, Math.floor(Math.log10(cell)));
  let unit = base;
  if (2 * base - cell < h * (cell - unit)) {
    unit = 2 * base;
    if (5 * base - cell < h5 * (cell - unit)) {
      unit = 5 * base;
      if (10 * base - cell < h * (cell - unit)) unit = 10 * base;
    }
  }

  // First and last multiples of the unit that cover [lo, hi].
  let ns = Math.floor(lo / unit + 1e-7);
  let nu = Math.ceil(hi / unit - 1e-7);
  while (ns * unit > lo + 1e-10 * unit) ns--;
  while (nu * unit < hi - 1e-10 * unit) nu++;

  // Make sure there are at least min.n intervals.
  const k = Math.round(nu - ns);
  if (k < minN) {
    const extra = minN - k;
    if (ns >= 0) {
      nu += Math.floor(extra / 2);
      ns -= Math.floor(extra / 2) + (extra % 2);
    } else {
      ns -= Math.floor(extra / 2);
      nu += Math.floor(extra / 2) + (extra % 2);
    }
  }

  // Build the values from whole multiples of the unit to avoid floating-point drift.
  const out: number[] = [];
  for (let i = ns; i <= nu; i++) out.push(unit >= 1 ? i * unit : i / Math.round(1 / unit));
  return out;
}

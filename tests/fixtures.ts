/** Load the JSON fixtures written by scripts/make-fixtures.R. */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** jsonlite writes length-1 vectors as plain numbers; turn them back into arrays. */
export const asArray = (v: number | number[] | null | undefined): number[] | null =>
  v == null ? null : Array.isArray(v) ? v : [v];

/** R writes NaN and NA as strings; treat anything that isn't a number as missing. */
export type RNumber = number | string | null;

export interface ModelFixture {
  theta?: number | number[] | null;
  logLik?: number | null;
  /** Standard errors from nlm's approximate Hessian. */
  se?: RNumber | RNumber[];
  /** Standard errors from an accurate (numDeriv) Hessian. */
  seAccurate?: RNumber | RNumber[];
  nlmCode?: number | null;
  table: { x: number[]; probability: RNumber[]; count?: number[] };
  returnLevels: { r: number; level: number | null; se: RNumber }[];
  /** Return level SEs using the accurate Hessian (Normal: corrected delta method). */
  returnLevelSEAccurate?: RNumber[];
  /** Relative frequency return levels using sorted data. */
  returnLevelsCorrected?: number[];
}

export const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

export interface Fixture {
  id: string;
  dataset: {
    values: number[];
    sorted: number[];
    n: number;
    mean: number;
    sd: number;
    quantiles: number[];
    nclassFD: number;
    pretty: number[];
  };
  models: Record<string, ModelFixture>;
}

const dir = join(import.meta.dirname, 'fixtures');

export const fixtures: Fixture[] = readdirSync(dir)
  .filter((f) => f.endsWith('.json') && !['parse.json', 'special.json'].includes(f))
  .map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));

export const parseCases: { input: string; values: number | number[]; dropped: number }[] =
  JSON.parse(readFileSync(join(dir, 'parse.json'), 'utf8'));

/** Relative difference, safe for values near zero. */
export const relDiff = (a: number, b: number) => Math.abs(a - b) / Math.max(Math.abs(b), 1e-8);

export const special: {
  gamma: { shape: number; z: number; x: number; upper: number; lower: number; lgamma: number }[];
  gammaQuantile: { shape: number; p: number; q: number }[];
  normal: { p: number; q: number; cdf: number }[];
} = JSON.parse(readFileSync(join(dir, 'special.json'), 'utf8'));

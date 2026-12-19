/** All the models, in the order students meet them. */
import type { Dataset } from '../data/Dataset';
import { EVModel } from './EVModel';
import { Exponential } from './Exponential';
import { Gamma } from './Gamma';
import { GEV } from './GEV';
import { Gumbel } from './Gumbel';
import { Normal } from './Normal';
import { RelativeFrequency } from './RelativeFrequency';

export { EVModel, Exponential, Gamma, GEV, Gumbel, Normal, RelativeFrequency };

/** The fitted probability models (everything except relative frequency). */
export function fitModels(data: Dataset): EVModel[] {
  return [new Gumbel(data), new GEV(data), new Normal(data), new Exponential(data), new Gamma(data)];
}

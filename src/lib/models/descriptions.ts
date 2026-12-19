/**
 * Plain-English descriptions of each model, for students. Kept apart from the
 * model classes so the maths and the wording can be edited separately.
 */

export interface ModelDescription {
  /** One or two sentences introducing the model. */
  summary: string;
  /** Symbols in the formula other than the parameters, with their meanings. */
  symbols: { symbol: string; meaning: string }[];
}

const X = [
  { symbol: 'X', meaning: 'the random variable: the largest value in one time period' },
  { symbol: 'x', meaning: 'a value of the random variable that we are interested in' },
];
const EXP = { symbol: '\\exp', meaning: 'the exponential function' };

export const descriptions: Record<string, ModelDescription> = {
  'relative-frequency': {
    summary:
      'The simplest approach uses only what has already happened: the probability of exceeding a value is the fraction of past observations that exceeded it. It can’t tell us anything about values bigger than the largest one we’ve seen.',
    symbols: X,
  },
  gumbel: {
    summary:
      'Extreme value theory says that the largest value in each time period (such as the highest wave each year) often follows a Gumbel distribution. It has two parameters: one for where the values are centred, and one for how spread out they are.',
    symbols: [...X, EXP],
  },
  gev: {
    summary:
      'The Generalised Extreme Value (GEV) distribution adds a third parameter to the Gumbel: the shape, ξ. When ξ is positive, very large values are more likely than the Gumbel model suggests; when ξ is negative, there is an upper limit that values can never pass; and when ξ is 0 it is the Gumbel distribution.',
    symbols: [...X, EXP],
  },
  normal: {
    summary:
      'The familiar bell-shaped curve. It is symmetric, so it can underestimate how likely very large values are when the data are skewed towards high values.',
    symbols: [
      ...X,
      { symbol: '\\Phi', meaning: 'the cumulative distribution function of the standard normal distribution' },
    ],
  },
  exponential: {
    summary:
      'A model with one parameter, where small values are the most common and larger values become steadily rarer. It only allows values greater than 0.',
    symbols: [...X, EXP],
  },
  gamma: {
    summary:
      'A flexible model with two parameters for values greater than 0, which can describe data that are skewed towards high values.',
    symbols: [
      ...X,
      { symbol: '\\Gamma', meaning: 'the gamma function' },
      { symbol: 't', meaning: 'a variable that runs over every value above x in the integral' },
    ],
  },
};

/**
 * Check every model against the original R implementation's results.
 *
 * Two kinds of check:
 * - The fit: our parameters should be at least as good as R's (log-likelihood
 *   at least as high), and match R's to 0.1%. When R's nlm() stopped short of
 *   the maximum (ours has a clearly higher log-likelihood), the parameter
 *   comparison is skipped.
 * - The formulas: with the parameters set to R's exact values, probabilities
 *   (to 1e-4), return levels (to 0.01) and standard errors (to 0.5%) should
 *   match R's. Standard errors are compared with R's values from an accurate
 *   numerical Hessian, because nlm()'s own Hessian is only approximate.
 */
import { describe, expect, it } from 'vitest';
import { Dataset } from '../src/lib/data/Dataset';
import {
  EVModel,
  Exponential,
  Gamma,
  GEV,
  Gumbel,
  Normal,
  RelativeFrequency,
} from '../src/lib/models';
import { asArray, fixtures, isNumber, relDiff, type RNumber } from './fixtures';

const constructors: Record<string, new (d: Dataset) => EVModel> = {
  Gumbel,
  GEV,
  Normal,
  Exponential,
  Gamma,
};

/** A copy of a fitted model with its parameters replaced by `theta`. */
function withTheta<T extends EVModel>(model: T, theta: number[]): T {
  return Object.assign(Object.create(Object.getPrototypeOf(model)), model, {
    theta,
    covarianceCache: undefined,
  });
}

const asRArray = (v: RNumber | RNumber[] | undefined): RNumber[] | null =>
  v == null ? null : Array.isArray(v) ? v : [v];

describe.each(fixtures)('$id', (fx) => {
  const data = new Dataset(fx.dataset.values);

  describe.each(Object.keys(constructors))('%s', (name) => {
    const expected = fx.models[name];
    const model = new constructors[name](data);
    const rTheta = asArray(expected.theta)!;
    const atRTheta = withTheta(model, rTheta);
    const ourLogLik = model.logLikelihood(model.theta);
    const rStoppedShort = ourLogLik > expected.logLik! + 1e-6;

    it('fits at least as well as R', () => {
      expect(model.fitError).toBeNull();
      expect(model.converged).toBe(true);
      expect(ourLogLik).toBeGreaterThanOrEqual(expected.logLik! - 1e-6);
    });

    it.skipIf(rStoppedShort)('fits the same parameters as R', () => {
      expect(model.theta).toHaveLength(rTheta.length);
      model.theta.forEach((t, i) => expect(relDiff(t, rTheta[i])).toBeLessThan(1e-3));
    });

    it('has the same log-likelihood function as R', () => {
      expect(atRTheta.logLikelihood(rTheta)).toBeCloseTo(expected.logLik!, 6);
    });

    it('gives the same exceedance probabilities as R', () => {
      expected.table.x.forEach((x, i) => {
        const p = atRTheta.exceedanceProb(x);
        const rP = expected.table.probability[i];
        if (isNumber(rP)) {
          expect(Math.abs(p - rP)).toBeLessThan(1e-4);
        } else {
          // R gives NaN beyond the end of the GEV's range, where the true value is 0 or 1.
          expect([0, 1]).toContain(p);
        }
      });
    });

    it('gives the same table breakpoints as R', () => {
      expect(model.prettyBreaks()).toEqual(expected.table.x);
    });

    it('gives the same return levels as R', () => {
      for (const { r, level } of expected.returnLevels) {
        expect(Math.abs(atRTheta.returnLevel(r) - level!)).toBeLessThan(1e-2);
      }
    });

    it('gives the same standard errors as R', () => {
      const rSE = asRArray(expected.seAccurate ?? expected.se)!;
      const se = atRTheta.standardErrors;
      if (rSE.every(isNumber)) {
        expect(se).not.toBeNull();
        se!.forEach((s, i) => expect(relDiff(s, rSE[i] as number)).toBeLessThan(5e-3));
      }
    });

    it('gives the same return level standard errors as R', () => {
      const rSEs = expected.returnLevelSEAccurate;
      if (!rSEs) {
        expect(model.hasReturnLevelSE).toBe(name === 'Exponential');
        if (name === 'Exponential') {
          // Exponential's SEs have formulas in R (no Hessian); compare directly.
          expected.returnLevels.forEach(({ r, se }) => {
            expect(relDiff(atRTheta.returnLevelSE(r)!, se as number)).toBeLessThan(1e-6);
          });
        }
        return;
      }
      expected.returnLevels.forEach(({ r }, i) => {
        if (isNumber(rSEs[i])) {
          expect(relDiff(atRTheta.returnLevelSE(r)!, rSEs[i])).toBeLessThan(5e-3);
        }
      });
    });
  });

  describe('RelativeFrequency', () => {
    const expected = fx.models.RelativeFrequency;
    const model = new RelativeFrequency(data);

    it('gives the same table as R', () => {
      const table = model.table();
      expect(table.map((row) => row.x)).toEqual(expected.table.x);
      expect(table.map((row) => row.count)).toEqual(expected.table.count);
      table.forEach((row, i) => expect(row.probability).toBeCloseTo(expected.table.probability[i] as number, 12));
    });

    it('gives the corrected return levels (using sorted data)', () => {
      expected.returnLevels.forEach(({ r }, i) => {
        expect(model.returnLevel(r)).toBe(expected.returnLevelsCorrected![i]);
      });
    });
  });
});

describe('unsuitable data', () => {
  const data = new Dataset([-2, 1, 3, 4.5]);

  it('Exponential and Gamma refuse data with values ≤ 0', () => {
    expect(new Exponential(data).fitError).toMatch(/greater than 0/);
    expect(new Gamma(data).fitError).toMatch(/greater than 0/);
  });

  it('the other models still fit', () => {
    expect(new Gumbel(data).fitError).toBeNull();
    expect(new Normal(data).fitError).toBeNull();
  });
});

describe('LaTeX', () => {
  it('writes negative parameters without "+-"', () => {
    const fx = fixtures.find((f) => f.id === 'wave-height')!;
    const gev = new GEV(new Dataset(fx.dataset.values));
    expect(gev.theta[2]).toBeLessThan(0);
    const latex = gev.probabilityLatex(10);
    expect(latex).not.toContain('+ -');
    expect(latex).toContain('1 - 0.10');
  });
});

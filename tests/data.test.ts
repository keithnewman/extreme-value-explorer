import { describe, expect, it } from 'vitest';
import { DataError, Dataset } from '../src/lib/data/Dataset';
import { demoDatasets } from '../src/lib/data/demoData';
import { parseFile, parseText } from '../src/lib/data/parse';
import { asArray, fixtures, parseCases } from './fixtures';

describe('Dataset', () => {
  it('rejects fewer than 2 values', () => {
    expect(() => new Dataset([1])).toThrow(DataError);
  });

  it('rejects identical values', () => {
    expect(() => new Dataset([2, 2, 2])).toThrow(DataError);
  });

  it('sorts and summarises', () => {
    const d = new Dataset([3, 1, 2, 4]);
    expect(d.sorted).toEqual([1, 2, 3, 4]);
    expect(d.values).toEqual([3, 1, 2, 4]);
    expect(d.summary()).toMatchObject({ n: 4, mean: 2.5, min: 1, median: 2.5, max: 4 });
  });
});

describe('demo datasets', () => {
  it.each(demoDatasets)('$name matches the R data', (demo) => {
    const fx = fixtures.find((f) => f.id === demo.id);
    expect(fx).toBeDefined();
    demo.values.forEach((v, i) => expect(v).toBeCloseTo(fx!.dataset.values[i], 10));
    expect(demo.values).toHaveLength(fx!.dataset.n);
  });
});

describe('parseText', () => {
  it.each(parseCases)('parses "$input" like R', ({ input, values, dropped }) => {
    const result = parseText(input);
    expect(result.values).toEqual(asArray(values) ?? []);
    expect(result.dropped).toBe(dropped);
  });

  it('also accepts tabs and Windows line endings', () => {
    expect(parseText('1\t2\r\n3').values).toEqual([1, 2, 3]);
  });
});

describe('parseFile', () => {
  it('reads every column and skips headings', () => {
    const text = 'year,height\n2001,8.5\n2002,9.1\n';
    expect(parseFile(text, ',')).toEqual({ values: [2001, 8.5, 2002, 9.1], dropped: 2 });
  });

  it('splits on any white space by default', () => {
    expect(parseFile('1  2\t3\n 4\n', '').values).toEqual([1, 2, 3, 4]);
  });

  it('strips quotation marks', () => {
    expect(parseFile('"1";"2.5"', ';').values).toEqual([1, 2.5]);
  });
});

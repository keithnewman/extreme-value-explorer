/**
 * Check the chart colours meet WCAG 2.2 AA contrast, in light and dark mode.
 *
 * - Chart text (axis labels, the legend, hover labels) needs 4.5:1 (WCAG 1.4.3).
 * - Lines and markers that carry data need 3:1 (WCAG 1.4.11).
 * Grid lines are decorative, so aren't checked.
 *
 * The rest of the page's colours are checked in the browser by the axe scan
 * (e2e/accessibility.spec.ts), because they come from CSS.
 */
import { describe, expect, it } from 'vitest';
import { chartPalettes } from '../src/lib/chartTheme';

/** Relative luminance of a #rrggbb colour, as WCAG defines it. */
function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two #rrggbb colours (1 to 21). */
export function contrast(a: string, b: string): number {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('contrast()', () => {
  it('matches known values', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrast('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
    expect(contrast('#767676', '#ffffff')).toBeCloseTo(4.54, 2); // the lightest grey that passes 4.5:1
  });
});

describe.each(Object.entries(chartPalettes))('%s chart palette', (_mode, palette) => {
  it('has text with at least 4.5:1 contrast', () => {
    expect(contrast(palette.ink, palette.background)).toBeGreaterThanOrEqual(4.5);
  });

  const marks: [string, string][] = [
    ['observed data', palette.data],
    ['relative frequency overlay', palette.overlay],
    ['axis lines', palette.axis],
    ...Object.entries(palette.models).map(([id, colour]): [string, string] => [`${id} model`, colour]),
  ];

  it.each(marks)('has %s with at least 3:1 contrast', (_name, colour) => {
    expect(contrast(colour, palette.background)).toBeGreaterThanOrEqual(3);
  });
});

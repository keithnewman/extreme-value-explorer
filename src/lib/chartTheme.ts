/**
 * Chart colours and shared Plotly settings.
 *
 * Observed data is always grey; each model keeps the same colour (and line
 * style, so lines can be told apart without colour) on every page. The model
 * colours are a colour-blind-checked categorical palette, used in this order,
 * with lighter versions of the same hues for dark mode. Every line colour has
 * at least 3:1 contrast against its chart background (WCAG 1.4.11).
 *
 * Plotly sets its colours itself rather than through CSS, so the palettes here
 * mirror the light and dark colours in global.css. Reading chartColours()
 * inside a $derived or $effect redraws the chart when the mode changes.
 */
import type { Config, Dash, Layout } from 'plotly.js';
import { theme } from './theme.svelte';

type ModelId = 'gumbel' | 'gev' | 'normal' | 'exponential' | 'gamma';

interface ChartPalette {
  /** Text, and marks that should stand out like text (e.g. the chosen value). */
  ink: string;
  /** Chart background: the same as the panel the chart sits in. */
  background: string;
  grid: string;
  axis: string;
  /** Observed data. */
  data: string;
  /** A translucent fill for the box plot. */
  dataFill: string;
  /** The relative frequency overlay: a lighter grey than the data. */
  overlay: string;
  models: Record<ModelId, string>;
}

const light: ChartPalette = {
  ink: '#212529',
  background: '#ffffff',
  grid: '#e9ecef',
  axis: '#868e96', // 3.3:1
  data: '#5f6b7a', // 5.4:1 on white
  dataFill: 'rgba(95, 107, 122, 0.15)',
  overlay: '#8a929d', // 3.1:1 on white
  models: {
    gumbel: '#257de0', // 4.1:1
    gev: '#e0560f', // 3.8:1
    normal: '#009473', // 3.8:1
    exponential: '#b07a00', // 3.7:1
    gamma: '#db5c93', // 3.5:1
  },
};

const dark: ChartPalette = {
  ink: '#f1f3f5',
  background: '#212529',
  grid: '#343a40',
  axis: '#868e96',
  data: '#a5adb8', // 6.8:1 on #212529
  dataFill: 'rgba(165, 173, 184, 0.2)',
  overlay: '#868e96', // 4.6:1
  models: {
    gumbel: '#4dabf7', // 6.2:1
    gev: '#ff8c42', // 6.7:1
    normal: '#20c997', // 7.3:1
    exponential: '#fcc419', // 9.6:1
    gamma: '#f783ac', // 6.5:1
  },
};

/** Both palettes, for checking their contrast in the tests. */
export const chartPalettes = { light, dark };

/** The chart colours for the current light or dark mode. */
export function chartColours(): ChartPalette {
  return theme.dark ? dark : light;
}

const modelDashes: Record<ModelId, Dash> = {
  gumbel: 'solid',
  gev: 'dash',
  normal: 'dot',
  exponential: 'dashdot',
  gamma: 'longdash',
};

/** A model's line colour (for the current mode) and dash style. */
export function modelStyle(id: string): { colour: string; dash: Dash } {
  return { colour: chartColours().models[id as ModelId], dash: modelDashes[id as ModelId] };
}

/** Settings every chart shares. A chart's own layout is merged on top. */
export function withBaseLayout(layout: Partial<Layout>): Partial<Layout> {
  const c = chartColours();
  const axis = { gridcolor: c.grid, linecolor: c.axis, zeroline: false };
  return {
    font: { family: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', size: 14, color: c.ink },
    // Fixed margins (Plotly's automargin redraws on a timer, which fails if the
    // chart has already been removed from the page).
    margin: { t: 24, r: 16, b: 56, l: 64 },
    paper_bgcolor: c.background,
    plot_bgcolor: c.background,
    hoverlabel: { bgcolor: c.background, bordercolor: c.axis, font: { color: c.ink } },
    legend: { orientation: 'h', x: 0, y: 1.02, yanchor: 'bottom' },
    ...layout,
    xaxis: { ...axis, ...layout.xaxis },
    yaxis: { ...axis, ...layout.yaxis },
  } as Partial<Layout>;
}

export const plotConfig: Partial<Config> = { displayModeBar: false, responsive: true };

/**
 * Chart colours and shared Plotly settings.
 *
 * Observed data is always grey; each model keeps the same colour (and line
 * style, so lines can be told apart without colour) on every page. The model
 * colours are a colour-blind-checked categorical palette, used in this order.
 */
import type { Config, Dash, Layout } from 'plotly.js';

export const dataColour = '#5f6b7a';

export const modelStyles: Record<string, { colour: string; dash: Dash }> = {
  gumbel: { colour: '#257de0', dash: 'solid' },
  gev: { colour: '#f47230', dash: 'dash' },
  normal: { colour: '#00b894', dash: 'dot' },
  exponential: { colour: '#f2a600', dash: 'dashdot' },
  gamma: { colour: '#ee7fac', dash: 'longdash' },
};

const axis = {
  gridcolor: '#e9ecef',
  linecolor: '#adb5bd',
  zeroline: false,
};

/** Settings every chart shares. A chart's own layout is merged on top. */
export function withBaseLayout(layout: Partial<Layout>): Partial<Layout> {
  return {
    font: { family: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', size: 14, color: '#212529' },
    // Fixed margins (Plotly's automargin redraws on a timer, which fails if the
    // chart has already been removed from the page).
    margin: { t: 24, r: 16, b: 56, l: 64 },
    paper_bgcolor: '#ffffff',
    plot_bgcolor: '#ffffff',
    hoverlabel: { bgcolor: '#ffffff', bordercolor: '#adb5bd', font: { color: '#212529' } },
    legend: { orientation: 'h', x: 0, y: 1.02, yanchor: 'bottom' },
    ...layout,
    xaxis: { ...axis, ...layout.xaxis },
    yaxis: { ...axis, ...layout.yaxis },
  } as Partial<Layout>;
}

export const plotConfig: Partial<Config> = { displayModeBar: false, responsive: true };

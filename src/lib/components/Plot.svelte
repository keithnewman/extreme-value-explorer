<!--
  A Plotly chart. Plotly is large, so it is only downloaded when the first
  chart is shown, rather than slowing down the start page.
-->
<script lang="ts">
  import type { Data, Layout } from 'plotly.js';
  import { plotConfig, withBaseLayout } from '../chartTheme';

  let {
    data,
    layout = {},
    label,
    height = 400,
  }: {
    data: Data[];
    layout?: Partial<Layout>;
    /** A description of the chart for screen readers. */
    label: string;
    height?: number;
  } = $props();

  let element: HTMLDivElement;

  let plotly: Promise<typeof import('plotly.js')> | null = null;
  const loadPlotly = () =>
    (plotly ??= import('plotly.js-cartesian-dist-min').then((m) => m.default));

  // Redraw whenever the data or layout change (Plotly.react only updates what changed).
  /** The latest drawing, so tidying up can wait for it to finish. */
  let drawing: Promise<unknown> = Promise.resolve();

  $effect(() => {
    const el = element;
    const fullLayout = withBaseLayout({ ...layout, height });
    const traces = data;
    drawing = loadPlotly().then((Plotly) => Plotly.react(el, traces, fullLayout, plotConfig));
  });

  // Tidy up when the chart is removed from the page (after any drawing in progress,
  // which Plotly can't finish once its chart has been removed).
  $effect(() => {
    const el = element;
    return () => {
      drawing.then(loadPlotly).then((Plotly) => Plotly.purge(el));
    };
  });
</script>

<div bind:this={element} class="plot" style:min-height="{height}px" role="img" aria-label={label}></div>

<style>
  .plot {
    inline-size: 100%;
  }
</style>

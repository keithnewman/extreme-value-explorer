<!-- Stage 1: summary statistics and plots of the data. -->
<script lang="ts">
  import type { Data } from 'plotly.js';
  import { chartColours } from '../chartTheme';
  import type { Dataset } from '../data/Dataset';
  import { fmt } from '../format';
  import { app } from '../state.svelte';
  import Plot from './Plot.svelte';

  let { dataset }: { dataset: Dataset } = $props();

  const summary = $derived(dataset.summary());
  const axisTitle = $derived(`${app.dataType} (${app.units})`);

  // Enough decimal places to show every value as it was given.
  const dp = $derived(Math.min(4, Math.max(...dataset.values.map((v) => (String(v).split('.')[1] ?? '').length))));

  const rows = $derived([
    ['Number of values', String(summary.n)],
    ['Mean', fmt(summary.mean, 2)],
    ['Standard deviation', fmt(summary.sd, 2)],
    ['Smallest value', fmt(summary.min, dp)],
    ['Lower quartile', fmt(summary.lowerQuartile, 2)],
    ['Median', fmt(summary.median, 2)],
    ['Upper quartile', fmt(summary.upperQuartile, 2)],
    ['Largest value', fmt(summary.max, dp)],
  ]);

  const c = $derived(chartColours());

  const traces: Data[] = $derived([
    {
      type: 'histogram',
      x: [...dataset.values],
      name: 'Histogram',
      marker: { color: c.data, line: { color: c.background, width: 2 } },
      hovertemplate: `%{x} ${app.units}: %{y} values<extra></extra>`,
    },
    {
      type: 'box',
      x: [...dataset.values],
      yaxis: 'y2',
      name: 'Box plot',
      boxpoints: 'all',
      jitter: 0.4,
      pointpos: 0,
      marker: { color: c.data, size: 8, symbol: 'circle-open', line: { width: 1.5 } },
      line: { color: c.data, width: 2 },
      fillcolor: c.dataFill,
      hoverinfo: 'x',
    },
  ]);
</script>

<h1 tabindex="-1">Explore the data</h1>
<p class="prose">
  Before fitting any models, look at the data. Each value is the largest {app.dataType.toLowerCase()}
  recorded in one {app.timeframe}. Are most values bunched together? Are there any unusually large ones?
</p>

<div class="columns wide-right">
  <div class="panel">
    <table class="numbers">
      <caption>Summary ({app.units})</caption>
      <tbody>
        {#each rows as [label, value] (label)}
          <tr>
            <th scope="row" class="label">{label}</th>
            <td>{value}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>

  <div class="panel">
    <h2>Histogram and box plot</h2>
    <Plot
      data={traces}
      label="Histogram and box plot of the {dataset.n} values. The summary table gives the key numbers."
      layout={{
        showlegend: false,
        bargap: 0,
        xaxis: { title: { text: axisTitle }, anchor: 'y2' },
        yaxis: { title: { text: 'Number of values' }, domain: [0.3, 1] },
        yaxis2: { domain: [0, 0.2], showticklabels: false, showgrid: false },
      }}
    />
  </div>
</div>

<div class="columns values">
  <div class="panel">
    <h2>The values, in the order they were recorded</h2>
    <p class="list">{dataset.values.map((v) => v.toFixed(dp)).join(", ")}</p>
  </div>
  <div class="panel">
    <h2>The values, from smallest to largest</h2>
    <p class="list">{dataset.sorted.map((v) => v.toFixed(dp)).join(", ")}</p>
  </div>
</div>

<style>
  .label {
    text-align: start;
    font-weight: var(--font-weight-4);
  }
  .values {
    margin-block-start: var(--size-5);
  }
  .list {
    font-family: var(--font-mono);
    font-size: var(--font-size-1);
    max-inline-size: none;
  }
  h2 {
    margin-block-start: 0;
  }
</style>

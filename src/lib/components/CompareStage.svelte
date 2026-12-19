<!-- Stage 4: every model's probabilities and return levels side by side. -->
<script lang="ts">
  import type { Data } from 'plotly.js';
  import { chartColours, modelStyle } from '../chartTheme';
  import { plural } from '../data/options';
  import { fmt } from '../format';
  import type { EVModel, RelativeFrequency } from '../models';
  import { fixed } from '../models/latex';
  import { scrollRegion } from '../scrollRegion';
  import { app } from '../state.svelte';
  import Formula from './Formula.svelte';
  import Plot from './Plot.svelte';

  let { relativeFrequency, models }: { relativeFrequency: RelativeFrequency; models: EVModel[] } = $props();

  const fitted = $derived(models.filter((m) => !m.fitError));
  const unfitted = $derived(models.filter((m) => m.fitError));
  const table = $derived(relativeFrequency.table());
  const type = $derived(app.dataType.toLowerCase());
  const periods = $derived(plural(app.timeframe));
  const returnPeriods = [10, 50, 100, 1000];

  const breaks = $derived(relativeFrequency.prettyBreaks());
  const dp = $derived(Math.max(0, -Math.floor(Math.log10((breaks[1] - breaks[0]) / 10) + 1e-9)));
  const hover = $derived(`Pr(X > %{x:.${dp}f} ${app.units}) = %{y:.4f}`);

  const c = $derived(chartColours());

  const traces: Data[] = $derived([
    ...fitted.map(
      (m): Data => ({
        type: 'scatter',
        mode: 'lines',
        x: m.curve().x,
        y: m.curve().y,
        name: m.name,
        line: { color: modelStyle(m.id).colour, dash: modelStyle(m.id).dash, width: 2, shape: 'spline' },
        hovertemplate: `${hover}<extra>${m.name}</extra>`,
      }),
    ),
    {
      type: 'scatter',
      mode: 'lines',
      x: relativeFrequency.curve().x,
      y: relativeFrequency.curve().y,
      name: 'Relative frequency',
      line: { color: c.data, width: 2, shape: 'hv' },
      hovertemplate: `${hover}<extra>Relative frequency</extra>`,
    },
    {
      type: 'scatter',
      mode: 'markers',
      x: [...relativeFrequency.data.values],
      y: relativeFrequency.data.values.map(() => 0),
      name: 'Observed values',
      marker: { color: c.data, symbol: 'line-ns-open', size: 14, line: { width: 2 } },
      hovertemplate: `Observed: %{x} ${app.units}<extra></extra>`,
    },
  ]);
</script>

<h1 tabindex="-1">Compare the models</h1>
<p class="prose">
  Which model describes your data best? A good model’s line stays close to the grey relative frequency
  steps, especially for the largest values, which matter most for extreme events.
</p>

{#if unfitted.length > 0}
  <p class="message warning">
    <strong>Warning:</strong> these models couldn’t be fitted, so aren’t shown: {unfitted.map((m) => `${m.name} (${m.fitError})`).join(' ')}
  </p>
{/if}

<div class="stack">
  <section class="panel">
    <h2>Plot of probabilities</h2>
    <Plot
      data={traces}
      height={480}
      label="The probability of exceeding each {type} under every model, with the relative frequencies from the data. The table below gives the same values."
      layout={{
        hovermode: 'x unified',
        xaxis: { title: { text: `${app.dataType} (${app.units})` } },
        yaxis: { title: { text: 'Probability of exceeding' }, range: [-0.03, 1.03] },
      }}
    />
  </section>

  <section class="panel">
    <h2>Table of probabilities</h2>
    <div class="table-scroll" {@attach scrollRegion('Table of probabilities')}>
      <table class="numbers">
        <caption>Probability of a {type} greater than <Formula tex="x" /> in any one {app.timeframe}</caption>
        <thead>
          <tr>
            <th scope="col"><Formula tex="x" /> ({app.units})</th>
            <th scope="col">Relative frequency</th>
            {#each fitted as m (m.id)}
              <th scope="col">{m.name}</th>
            {/each}
          </tr>
        </thead>
        <tbody>
          {#each table as row (row.x)}
            <tr>
              <td>{fmt(row.x, dp)}</td>
              <td>{fixed(row.probability, 4)}</td>
              {#each fitted as m (m.id)}
                <td>{fixed(m.exceedanceProb(row.x), 4)}</td>
              {/each}
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </section>

  <section class="panel">
    <h2>Return levels</h2>
    <p class="prose">
      Different models can give very different answers to “how big is a once in 100 {periods} event?”,
      especially for rare events. This is why choosing a good model matters.
    </p>
    <div class="table-scroll" {@attach scrollRegion('Return levels')}>
      <table class="numbers">
        <caption>The {type} ({app.units}) expected to be exceeded once every …</caption>
        <thead>
          <tr>
            <th scope="col" class="text">Model</th>
            {#each returnPeriods as r (r)}
              <th scope="col">{r} {periods}</th>
            {/each}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" class="text">Relative frequency</th>
            {#each returnPeriods as r (r)}
              <td>{r > relativeFrequency.data.n ? '–' : fmt(relativeFrequency.returnLevel(r), 2)}</td>
            {/each}
          </tr>
          {#each fitted as m (m.id)}
            <tr>
              <th scope="row" class="text">{m.name}</th>
              {#each returnPeriods as r (r)}
                <td>{fmt(m.returnLevel(r), 2)}</td>
              {/each}
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    <p class="muted">
      – Relative frequency can’t estimate events rarer than once every {relativeFrequency.data.n}
      {periods}, the length of the record.
    </p>
  </section>
</div>

<style>
  .text {
    text-align: start;
  }
  .table-scroll {
    max-block-size: 32rem;
    overflow: auto;
  }
  .table-scroll thead th {
    position: sticky;
    top: 0;
    background: var(--surface);
  }
  caption {
    caption-side: top;
  }
</style>

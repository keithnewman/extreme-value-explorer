<!--
  One model's page: how the probability is calculated, the fitted parameters,
  a table and plot of probabilities, and the two calculators.
  Equivalent of the Shiny module in R/probabilityModule.R.
-->
<script lang="ts">
  import type { Data, Layout } from 'plotly.js';
  import { chartColours, modelStyle } from '../chartTheme';
  import { fmt } from '../format';
  import { RelativeFrequency, type EVModel } from '../models';
  import { descriptions } from '../models/descriptions';
  import { fixed } from '../models/latex';
  import { scrollRegion } from '../scrollRegion';
  import { app } from '../state.svelte';
  import Formula from './Formula.svelte';
  import Plot from './Plot.svelte';
  import ProbabilityPanel from './ProbabilityPanel.svelte';
  import ReturnLevelPanel from './ReturnLevelPanel.svelte';

  let { model }: { model: EVModel } = $props();

  const isRF = $derived(model instanceof RelativeFrequency);
  const description = $derived(descriptions[model.id]);
  const type = $derived(app.dataType.toLowerCase());
  const axisTitle = $derived(`${app.dataType} (${app.units})`);
  const c = $derived(chartColours());
  const colour = $derived(isRF ? c.data : modelStyle(model.id).colour);

  // The table's values set the range and step of the probability slider.
  const breaks = $derived(model.prettyBreaks());
  const breakStep = $derived(breaks[1] - breaks[0]);
  const sliderStep = $derived(breakStep / 10);
  /** Decimal places for showing values of x. */
  const dp = $derived(Math.max(0, -Math.floor(Math.log10(sliderStep) + 1e-9)));

  // Calculator settings. The probability calculator starts at a random value
  // within the data, as the Shiny app did. (These are writable: the sliders change them.)
  let x = $derived.by(() => {
    const random = model.data.min + Math.random() * (model.data.max - model.data.min);
    return Number((Math.round(random / sliderStep) * sliderStep).toFixed(dp));
  });
  let r = $state(100);
  let showSE = $state(false);
  // Optionally overlay the relative frequency steps to compare with the model.
  let showRF = $state(false);
  const rf = $derived(app.relativeFrequency);
  const canOverlay = $derived(!isRF && rf !== null);

  const ses = $derived(model.standardErrors);
  const table = $derived(model.table());
  const curve = $derived(model.curve());
  const p = $derived(Number.isFinite(x) ? model.exceedanceProb(x) : NaN);

  const traces: Data[] = $derived([
    {
      type: 'scatter',
      mode: 'lines',
      x: curve.x,
      y: curve.y,
      name: model.name,
      line: { color: colour, width: 2, shape: isRF ? 'hv' : 'spline', dash: isRF ? 'solid' : modelStyle(model.id).dash },
      hovertemplate: `Pr(X > %{x:.${dp}f} ${app.units}) = %{y:.4f}<extra></extra>`,
    },
    {
      type: 'scatter',
      mode: 'markers',
      x: [...model.data.values],
      y: model.data.values.map(() => 0),
      name: 'Observed values',
      marker: { color: c.data, symbol: 'line-ns-open', size: 14, line: { width: 2 } },
      hovertemplate: `Observed: %{x} ${app.units}<extra></extra>`,
    },
    ...(showRF && canOverlay && rf
      ? [
          {
            type: 'scatter',
            mode: 'lines',
            x: rf.curve().x,
            y: rf.curve().y,
            name: 'Relative frequency',
            line: { color: c.overlay, width: 2, shape: 'hv' },
            hovertemplate: `Relative frequency: Pr(X > %{x:.${dp}f} ${app.units}) = %{y:.4f}<extra></extra>`,
          } as Data,
        ]
      : []),
    {
      type: 'scatter',
      mode: 'markers',
      x: [x],
      y: [p],
      name: 'Your chosen value',
      marker: { color: c.ink, size: 10, line: { color: c.background, width: 2 } },
      hovertemplate: `Your value: Pr(X > %{x:.${dp}f}) = %{y:.4f}<extra></extra>`,
    },
  ]);

  const layout: Partial<Layout> = $derived({
    showlegend: showRF && canOverlay,
    legend: { orientation: 'h', y: -0.2 },
    hovermode: 'closest',
    xaxis: { title: { text: axisTitle } },
    yaxis: { title: { text: 'Probability of exceeding' }, range: [-0.03, 1.03] },
    // A dashed line from the axis up to the chosen value
    shapes: [
      { type: 'line', x0: x, x1: x, y0: 0, y1: p, line: { color: c.ink, width: 1, dash: 'dot' } },
    ],
  });
</script>

<h1 tabindex="-1">{model.name}{isRF ? '' : ' model'}</h1>
<p class="prose">{description.summary}</p>

{#if model.fitError}
  <p class="message warning"><strong>Warning:</strong> {model.fitError}</p>
{:else}
  <div class="stack">
    <section class="panel">
      <h2>How the probability is calculated</h2>
      <p>The probability of a {type} greater than a value <Formula tex="x" /> in one {app.timeframe} is</p>
      <Formula display tex={model.formulaLatex} />
      <p>where</p>
      <ul>
        {#each model.parameters as parameter (parameter.symbol)}
          <li><Formula tex={parameter.symbol} /> is the <em>{parameter.name}</em> parameter</li>
        {/each}
        {#each description.symbols as { symbol, meaning } (symbol)}
          <li><Formula tex={symbol} /> is {meaning}</li>
        {/each}
      </ul>

      {#if model.parameters.length > 0}
        <h2>The best-fitting values for your data</h2>
        <p>
          The computer has found the parameter values that make your data most likely (the
          <em>maximum likelihood estimates</em>):
        </p>
        <table class="numbers parameters">
          <thead>
            <tr>
              <th scope="col" class="text">Parameter</th>
              <th scope="col">Estimate</th>
              {#if showSE}<th scope="col">Standard error</th>{/if}
            </tr>
          </thead>
          <tbody>
            {#each model.parameters as parameter, i (parameter.symbol)}
              <tr>
                <th scope="row" class="text"><Formula tex={parameter.symbol} /> ({parameter.name})</th>
                <td>{fixed(model.theta[i], 3)}</td>
                {#if showSE}<td>{ses ? fixed(ses[i], 3) : 'not available'}</td>{/if}
              </tr>
            {/each}
          </tbody>
        </table>
        <label class="checkbox">
          <input type="checkbox" bind:checked={showSE} />
          Show standard errors (how uncertain each estimate is)
        </label>
        {#if !model.converged}
          <p class="message warning">
            <strong>Warning:</strong> the fitting method didn’t fully settle on an answer for this data, so treat these results with
            caution.
          </p>
        {/if}
      {:else}
        <p>There are no parameters to estimate: we only count the {model.data.n} observed values.</p>
      {/if}
    </section>

    <div class="columns wide-right">
      <section class="panel">
        <h2>Table of probabilities</h2>
        <div class="table-scroll" {@attach scrollRegion('Table of probabilities')}>
          <table class="numbers">
            <thead>
              <tr>
                <th scope="col"><Formula tex="x" /> ({app.units})</th>
                {#if isRF}<th scope="col">Values greater than <Formula tex="x" /></th>{/if}
                <th scope="col">Probability of exceeding <Formula tex="x" /></th>
              </tr>
            </thead>
            <tbody>
              {#each table as row (row.x)}
                <tr>
                  <td>{fmt(row.x, dp)}</td>
                  {#if isRF && 'count' in row}<td>{row.count}</td>{/if}
                  <td>{fixed(row.probability, 4)}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </section>

      <section class="panel">
        <h2>Plot of probabilities</h2>
        <p class="muted">
          The line shows the probability of exceeding each {type}. Ticks along the bottom mark the observed
          values, and the dot is the value chosen in the calculator below.
        </p>
        {#if canOverlay}
          <label class="checkbox">
            <input type="checkbox" bind:checked={showRF} />
            Overlay the relative frequency for comparison
          </label>
        {/if}
        <Plot
          data={traces}
          {layout}
          label="The probability of exceeding each {type} under the {model.name} model. The table gives the same values."
        />
      </section>
    </div>

    <div class="columns">
      <ProbabilityPanel {model} bind:x min={breaks[0]} max={breaks[breaks.length - 1]} step={sliderStep} {dp} />
      <ReturnLevelPanel {model} bind:r />
    </div>
  </div>
{/if}

<style>
  ul {
    padding-inline-start: var(--size-5);
  }
  .parameters {
    inline-size: auto;
    min-inline-size: 18rem;
  }
  .text {
    text-align: start;
    font-weight: var(--font-weight-4);
  }
  .checkbox {
    display: flex;
    align-items: center;
    gap: var(--size-2);
    margin-block-start: var(--size-3);
    font-weight: var(--font-weight-4);
  }
  .table-scroll {
    max-block-size: 28rem;
    overflow-y: auto;
  }
  .table-scroll thead th {
    position: sticky;
    top: 0;
    background: var(--surface);
  }
</style>

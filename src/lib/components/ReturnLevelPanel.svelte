<!-- "How high should we build a sea wall?": the return level for a chosen return period. -->
<script lang="ts">
  import { plural } from '../data/options';
  import { fmt, sig } from '../format';
  import type { EVModel } from '../models';
  import { RelativeFrequency } from '../models';
  import { fixed } from '../models/latex';
  import { app } from '../state.svelte';
  import Formula from './Formula.svelte';

  let { model, r = $bindable() }: { model: EVModel; r: number } = $props();

  let showSE = $state(false);

  // The number box can be empty or hold a fraction while being typed in.
  const period = $derived(Number.isFinite(r) && r >= 2 ? Math.round(r) : 2);
  const level = $derived(model.returnLevel(period));
  const se = $derived(model.returnLevelSE(period));
  const type = $derived(app.dataType.toLowerCase());
  const periods = $derived(plural(app.timeframe));
  const isWave = $derived(app.dataType === 'Wave height');
  const isRF = $derived(model instanceof RelativeFrequency);
</script>

<div class="panel calculator">
  <h2>{isWave ? 'How high should we build a sea wall?' : `How extreme could the ${type} get?`}</h2>

  <label for="{model.id}-r">Plan for an event that happens on average once every</label>
  <div class="slider-row">
    <input
      id="{model.id}-r"
      type="range"
      min="2"
      max="1000"
      step="1"
      bind:value={r}
      aria-valuetext="once every {period} {periods}"
    />
    <input type="number" min="2" max="100000" step="1" bind:value={r} aria-label="Number of {periods}" />
    <span>{periods}</span>
  </div>

  <p>
    An event that happens once every {period}
    {periods} has a probability of <Formula tex="p = 1/{period} = {sig(1 / period)}" /> of happening in any one {app.timeframe}.
    The {type} with this chance of being exceeded is the <strong>{period}-{app.timeframe} return level</strong>:
  </p>
  <Formula display tex={model.returnLevelLatex(period)} />
  <div class="answer">
    <Formula display tex={`z_{${period}} = ${fixed(level, 2)}\\text{ ${app.units}}`} />
  </div>
  <p class="muted">(to 2 decimal places)</p>
  {#if isRF}
    <p class="muted">
      <Formula tex={'x_{(k)}'} /> means the <Formula tex="k" />th smallest of the {model.data.n} values.
    </p>
  {/if}

  {#if model.hasReturnLevelSE && se !== null}
    <label class="checkbox">
      <input type="checkbox" bind:checked={showSE} />
      Show the standard error
    </label>
    {#if showSE}
      <p>
        Standard error: {fmt(se, 2)}
        {app.units}. This measures how uncertain the estimate is: the larger it is, the less sure we
        can be.
      </p>
    {/if}
  {/if}

  <!-- Announced when it changes, so screen reader users hear the answer as they move the slider. -->
  <p class="conclusion" aria-live="polite">
    {#if isWave}
      So a sea wall would need to be at least {fmt(level, 2)}
      {app.units} high to hold back the highest wave expected once every {period}
      {periods}.
    {:else}
      So we’d expect a {type} above {fmt(level, 2)}
      {app.units} about once every {period}
      {periods}.
    {/if}
  </p>

  {#if isRF && period > model.data.n}
    <p class="message warning">
      <strong>Warning:</strong> we only have {model.data.n}
      {periods} of data, so relative frequency can’t estimate anything rarer than once every {model.data.n}
      {periods}: it just gives the largest value seen so far. Probability models can go further.
    </p>
  {/if}
</div>

<style>
  .calculator {
    border-block-start: 4px solid var(--brand);
  }
  .slider-row {
    display: grid;
    grid-template-columns: 1fr 7rem auto;
    align-items: center;
    gap: var(--size-3);
  }
  input[type='number'] {
    inline-size: 100%;
  }
  .checkbox {
    display: flex;
    align-items: center;
    gap: var(--size-2);
    font-weight: var(--font-weight-4);
  }
  /* The result of the calculation, highlighted */
  .answer {
    background: var(--brand-soft);
    border-radius: var(--radius);
    padding-inline: var(--size-3);
  }
  .conclusion {
    font-weight: var(--font-weight-6);
  }
  .muted {
    margin-block-start: 0;
    font-size: var(--font-size-1);
  }
</style>

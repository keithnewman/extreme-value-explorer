<!-- "What's the chance of exceeding a value?": an exceedance probability calculator. -->
<script lang="ts">
  import { plural } from '../data/options';
  import { oneIn } from '../format';
  import type { EVModel } from '../models';
  import { RelativeFrequency } from '../models';
  import { fixed } from '../models/latex';
  import { app } from '../state.svelte';
  import Formula from './Formula.svelte';

  let {
    model,
    x = $bindable(),
    min,
    max,
    step,
    dp,
  }: { model: EVModel; x: number; min: number; max: number; step: number; dp: number } = $props();

  // The number box can be empty while being typed in.
  const value = $derived(Number.isFinite(x) ? x : min);
  const p = $derived(model.exceedanceProb(value));
  const type = $derived(app.dataType.toLowerCase());
</script>

<div class="panel calculator">
  <h2>What’s the chance of exceeding a value?</h2>

  <label for="{model.id}-x">Choose a {type}</label>
  <div class="slider-row">
    <input
      id="{model.id}-x"
      type="range"
      {min}
      {max}
      {step}
      bind:value={x}
      aria-valuetext="{fixed(value, dp)} {app.units}"
    />
    <input type="number" {min} {max} {step} bind:value={x} aria-label="{app.dataType} in {app.units}" />
    <span>{app.units}</span>
  </div>

  {#if model instanceof RelativeFrequency}
    <p>
      In {model.countExceeding(value)} of the {model.data.n}
      {plural(app.timeframe)} recorded, the {type} was greater than {fixed(value, dp)}
      {app.units}. So the probability of this happening in any one {app.timeframe} is
    </p>
  {:else}
    <p>
      The probability of a {type} greater than {fixed(value, dp)}
      {app.units} in any one {app.timeframe} is
    </p>
  {/if}
  <Formula display tex={model.probabilityLatex(value)} />
  <div class="answer"><Formula display tex="\Pr(X > {fixed(value, 2)}) = {fixed(p, 4)}" /></div>
  <p class="muted">(to 4 decimal places)</p>
  <!-- Announced when it changes, so screen reader users hear the answer as they move the slider. -->
  <p class="conclusion" aria-live="polite">That’s {oneIn(p)} in any one {app.timeframe}.</p>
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

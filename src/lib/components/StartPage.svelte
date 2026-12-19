<!-- The start page: choose a dataset and describe it. -->
<script lang="ts">
  import { demoDatasets } from '../data/demoData';
  import { fmt } from '../format';
  import { app } from '../state.svelte';
  import ChoiceCard from './ChoiceCard.svelte';
  import DataContext from './DataContext.svelte';
  import FileUpload from './FileUpload.svelte';
  import ManualEntry from './ManualEntry.svelte';

  const waitingForData = $derived(app.source !== 'demo' && app.values.length === 0);
</script>

<section class="prose intro">
  <p class="lead">
    How high should a sea wall be to protect a town from a “once in 100 years” storm? To answer
    questions like this, statisticians fit <strong>probability models</strong> to records of past
    extremes, such as the highest wave each year.
  </p>
  <p>
    Choose some data, and this tool will take you through fitting several models and using them to
    estimate how often extreme events happen.
  </p>
</section>

<section aria-labelledby="choose-heading">
  <h2 id="choose-heading"><span class="step">1</span> Choose some data</h2>
  <div class="card-grid">
    {#each demoDatasets as demo (demo.id)}
      <ChoiceCard
        title={demo.name}
        selected={app.source === 'demo' && app.demoId === demo.id}
        onselect={() => app.chooseDemo(demo.id)}
      >
        {demo.place}<br />{demo.values.length} values, {demo.years}
      </ChoiceCard>
    {/each}
    <ChoiceCard title="Type in your own" selected={app.source === 'manual'} onselect={() => (app.source = 'manual')}>
      Type or paste numbers
    </ChoiceCard>
    <ChoiceCard title="Upload a file" selected={app.source === 'file'} onselect={() => (app.source = 'file')}>
      A text or CSV file of numbers
    </ChoiceCard>
  </div>

  <div class="chosen">
    {#if app.source === 'demo'}
      <div class="panel demo">
        <div>
          <h3>{app.demo.name}</h3>
          <p>{app.demo.description}</p>
        </div>
        <iframe
          title="Map of {app.demo.place}"
          src={app.demo.mapUrl}
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
        ></iframe>
      </div>
    {:else if app.source === 'manual'}
      <ManualEntry />
    {:else}
      <FileUpload />
    {/if}
  </div>
</section>

<section aria-labelledby="describe-heading">
  <h2 id="describe-heading"><span class="step">2</span> Tell us about your data</h2>
  <DataContext />
</section>

<section aria-labelledby="start-heading">
  <h2 id="start-heading"><span class="step">3</span> Start exploring</h2>
  <div class="panel ready" aria-live="polite">
    {#if waitingForData}
      <p>Type in or upload your data in step 1 to continue.</p>
    {:else if app.dataError}
      <p class="message error"><strong>Error:</strong> {app.dataError}</p>
    {:else if app.dataset}
      <p>
        Ready: <strong>{app.dataset.n} values</strong>, from {fmt(app.dataset.min, 2)} to
        {fmt(app.dataset.max, 2)}
        {app.units}.
      </p>
    {/if}
    {#if app.dropped > 0}
      <p class="message warning">
        <strong>Warning:</strong>
        {app.dropped}
        {app.dropped === 1 ? 'entry wasn’t a number and has' : 'entries weren’t numbers and have'} been
        left out.
      </p>
    {/if}
    <div>
      <button type="button" class="button primary" disabled={!app.dataset} onclick={() => app.goTo('explore')}>
        Start exploring →
      </button>
    </div>
  </div>
</section>

<style>
  .lead {
    font-size: var(--font-size-3);
  }
  .step {
    display: inline-grid;
    place-items: center;
    inline-size: 1.6em;
    block-size: 1.6em;
    margin-inline-end: var(--size-2);
    border-radius: var(--radius-round);
    background: var(--brand);
    color: var(--on-brand);
    font-size: 0.8em;
  }
  .chosen {
    margin-block-start: var(--size-4);
  }
  .demo {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
    gap: var(--size-4);
  }
  .demo h3 {
    margin-block-start: 0;
  }
  iframe {
    inline-size: 100%;
    min-block-size: 16rem;
    border: 0;
    border-radius: var(--radius);
  }
  .ready {
    display: grid;
    gap: var(--size-3);
  }
  .ready p {
    margin: 0;
  }
</style>

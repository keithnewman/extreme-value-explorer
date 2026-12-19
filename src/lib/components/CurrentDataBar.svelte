<!-- A reminder of the current data, with a way back to the start page. -->
<script lang="ts">
  import { app, hashFor } from '../state.svelte';

  const name = $derived(app.source === 'demo' ? app.demo.name : app.source === 'file' ? app.file?.name : 'Your data');
</script>

<div class="bar">
  <p>
    <strong>{name}</strong>
    <span class="muted">· {app.dataType} ({app.units}) · {app.dataset?.n} values, one per {app.timeframe}</span>
  </p>
  <a class="button" href={hashFor('start')}>Change data</a>
</div>

<style>
  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--size-2) var(--size-4);
  }
  p {
    margin: 0;
  }
</style>

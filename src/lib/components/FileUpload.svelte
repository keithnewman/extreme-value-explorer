<!-- Upload a text file of data. The file is read in the browser: it isn't sent anywhere. -->
<script lang="ts">
  import { separators } from '../data/parse';
  import { app } from '../state.svelte';

  async function readFile(event: Event) {
    const file = (event.currentTarget as HTMLInputElement).files?.[0];
    if (file) app.file = { name: file.name, text: await file.text() };
  }
</script>

<div class="panel">
  <div class="field">
    <label for="data-file">Choose a text file (.txt or .csv)</label>
    <input id="data-file" type="file" accept=".txt,.csv,text/plain,text/csv" onchange={readFile} />
    {#if app.file}
      <span class="muted">Using <strong>{app.file.name}</strong></span>
    {/if}
  </div>

  <div class="field">
    <label for="separator">What separates the values in the file?</label>
    <select id="separator" bind:value={app.separator} aria-describedby="separator-help">
      {#each separators as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </select>
    <p class="muted" id="separator-help">
      Every column is read, and anything that isn’t a number (such as a column heading) is left
      out. If the numbers come out wrong, try a different separator.
    </p>
  </div>
</div>

<style>
  .panel {
    display: grid;
    gap: var(--size-4);
  }
  .field {
    display: grid;
    gap: var(--size-1);
  }
  p {
    margin: 0;
  }
</style>

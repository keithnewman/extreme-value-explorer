<!-- Type in your own data. Values are read as you type. -->
<script lang="ts">
  import { app } from '../state.svelte';
</script>

<div class="panel">
  <label for="manual-data">Type or paste your data</label>
  <p class="muted" id="manual-help">
    Separate the values with commas, spaces, semicolons or new lines. Each value should be the
    largest measurement from one time period, such as the highest wave each year.
  </p>
  <textarea
    id="manual-data"
    rows="6"
    aria-describedby="manual-help"
    placeholder="e.g. 8.5, 8.9, 9.1, 8.9, 8.4, 9.7"
    bind:value={app.manualText}
  ></textarea>
  <div>
    <button type="button" class="button" onclick={() => (app.manualText = '')}>Clear</button>
  </div>
</div>

<style>
  textarea {
    inline-size: 100%;
    font-family: var(--font-mono);
  }
  .panel {
    display: grid;
    gap: var(--size-2);
  }
  p {
    margin: 0;
  }
</style>

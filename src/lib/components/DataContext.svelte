<!-- What the data represents, its units, and how often it was measured. -->
<script lang="ts">
  import { dataTypes, timeframes, unitGroups } from '../data/options';
  import { app } from '../state.svelte';
</script>

<div class="panel fields">
  <div class="field">
    <label for="data-type">What does your data measure?</label>
    <select id="data-type" bind:value={app.dataType}>
      {#each dataTypes as type (type)}
        <option value={type}>{type}</option>
      {/each}
    </select>
  </div>

  <div class="field">
    <label for="units">What units is it measured in?</label>
    <select id="units" bind:value={app.units}>
      {#each unitGroups as group (group.group)}
        <optgroup label={group.group}>
          {#each group.options as option (option.value)}
            <option value={option.value}>{option.label}</option>
          {/each}
        </optgroup>
      {/each}
    </select>
  </div>

  <div class="field">
    <label for="timeframe">How often was one value recorded?</label>
    <select id="timeframe" bind:value={app.timeframe}>
      {#each timeframes as group (group.group)}
        <optgroup label={group.group}>
          {#each group.options as option (option.value)}
            <option value={option.value}>{option.label}</option>
          {/each}
        </optgroup>
      {/each}
    </select>
  </div>
</div>

<style>
  .fields {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
    gap: var(--size-4);
  }
  .field {
    display: grid;
    gap: var(--size-1);
    align-content: start;
  }
</style>

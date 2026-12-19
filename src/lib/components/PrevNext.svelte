<!-- Links to the previous and next pages in the suggested order. -->
<script lang="ts">
  import { app, hashFor, neighbours, pageTitle } from '../state.svelte';

  const links = $derived(neighbours(app.page));
</script>

<nav class="prev-next" aria-label="Previous and next">
  {#if links.previous}
    <a class="button" href={hashFor(links.previous)} rel="prev">
      ← {links.previous === 'start' ? 'Change data' : pageTitle(links.previous)}
    </a>
  {/if}
  {#if links.next}
    <a class="button primary next" href={hashFor(links.next)} rel="next">
      Next: {pageTitle(links.next)} →
    </a>
  {/if}
</nav>

<style>
  .prev-next {
    display: flex;
    flex-wrap: wrap;
    gap: var(--size-3);
    margin-block-start: var(--size-8);
    padding-block-start: var(--size-4);
    border-block-start: 1px solid var(--border);
  }
  .next {
    margin-inline-start: auto;
  }
</style>

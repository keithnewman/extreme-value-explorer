<!-- Tabs for the five probability models in stage 3. -->
<script lang="ts">
  import { modelStyle } from '../chartTheme';
  import { app, hashFor, type PageId } from '../state.svelte';

  const tabs: { page: PageId; title: string }[] = [
    { page: 'gumbel', title: 'Gumbel' },
    { page: 'gev', title: 'GEV' },
    { page: 'normal', title: 'Normal' },
    { page: 'exponential', title: 'Exponential' },
    { page: 'gamma', title: 'Gamma' },
  ];
</script>

<nav aria-label="Probability models">
  <ul>
    {#each tabs as tab (tab.page)}
      <li>
        <a href={hashFor(tab.page)} aria-current={app.page === tab.page ? 'page' : undefined}>
          <span class="swatch" style:background={modelStyle(tab.page).colour}></span>
          {tab.title}
        </a>
      </li>
    {/each}
  </ul>
</nav>

<style>
  ul {
    display: flex;
    flex-wrap: wrap;
    gap: var(--size-1);
    margin: 0;
    padding: 0;
    list-style: none;
    border-block-end: 2px solid var(--border);
  }
  a {
    display: flex;
    align-items: center;
    gap: var(--size-2);
    padding: var(--size-2) var(--size-3);
    border: 2px solid transparent;
    border-block-end: 0;
    border-radius: var(--radius) var(--radius) 0 0;
    color: var(--text);
    text-decoration: none;
    font-weight: var(--font-weight-6);
    margin-block-end: -2px;
  }
  a:hover {
    background: var(--surface);
  }
  /* The current tab: a surface-coloured tab joined to the page, marked with a
     bar along its top so it stands out without relying on the faint border. */
  a[aria-current] {
    background: var(--surface);
    border-color: var(--border);
    border-block-end: 2px solid var(--surface);
    box-shadow: inset 0 4px 0 var(--brand);
  }
  .swatch {
    inline-size: 0.75rem;
    block-size: 0.75rem;
    border-radius: var(--radius-round);
  }
</style>

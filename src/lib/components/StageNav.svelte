<!-- The four stages of the analysis. Any stage can be opened at any time. -->
<script lang="ts">
  import { app, hashFor, pages, type PageId } from '../state.svelte';

  const stages: { number: number; title: string; page: PageId }[] = [
    { number: 1, title: 'Explore the data', page: 'explore' },
    { number: 2, title: 'Relative frequency', page: 'relative-frequency' },
    { number: 3, title: 'Probability models', page: 'gumbel' },
    { number: 4, title: 'Compare the models', page: 'compare' },
  ];

  const currentStage = $derived(pages.find((p) => p.id === app.page)?.stage);
</script>

<nav aria-label="Stages">
  <ol>
    {#each stages as stage (stage.number)}
      <li>
        <a href={hashFor(stage.page)} aria-current={currentStage === stage.number ? 'step' : undefined}>
          <span class="number">{stage.number}</span>
          <span>{stage.title}</span>
        </a>
      </li>
    {/each}
  </ol>
</nav>

<style>
  ol {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
    gap: var(--size-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  a {
    display: flex;
    align-items: center;
    gap: var(--size-2);
    block-size: 100%;
    padding: var(--size-2) var(--size-3);
    border: 2px solid var(--control-border);
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--text);
    font-weight: var(--font-weight-6);
    text-decoration: none;
  }
  a:hover {
    border-color: var(--brand-hover);
  }
  a[aria-current] {
    border-color: var(--brand);
    background: var(--brand);
    color: var(--on-brand);
  }
  .number {
    display: inline-grid;
    place-items: center;
    flex: none;
    inline-size: 1.75em;
    block-size: 1.75em;
    border-radius: var(--radius-round);
    background: var(--brand-soft);
    color: var(--brand);
  }
  a[aria-current] .number {
    background: var(--on-brand);
  }
</style>

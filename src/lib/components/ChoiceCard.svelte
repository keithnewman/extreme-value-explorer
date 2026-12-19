<!-- A selectable card on the start page: a demo dataset, or a way to give your own data. -->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    title,
    selected,
    onselect,
    children,
  }: { title: string; selected: boolean; onselect: () => void; children: Snippet } = $props();
</script>

<button type="button" class="card" class:selected aria-pressed={selected} onclick={onselect}>
  <span class="title">{title}</span>
  <!-- Shows which card is chosen without relying on colour (aria-pressed tells screen readers). -->
  {#if selected}<span class="tick" aria-hidden="true">✓</span>{/if}
  <span class="details">{@render children()}</span>
</button>

<style>
  .card {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--size-1);
    padding: var(--size-3) var(--size-4);
    border: 2px solid var(--control-border);
    border-radius: var(--radius-3);
    background: var(--surface);
    color: var(--text);
    font: inherit;
    text-align: start;
    cursor: pointer;
    box-shadow: var(--shadow-1);
  }
  .card:hover {
    border-color: var(--brand-hover);
  }
  .card.selected {
    border-color: var(--brand);
    background: var(--brand-soft);
  }
  .tick {
    position: absolute;
    inset-block-start: var(--size-2);
    inset-inline-end: var(--size-2);
    display: grid;
    place-items: center;
    inline-size: 1.5rem;
    block-size: 1.5rem;
    border-radius: var(--radius-round);
    background: var(--brand);
    color: var(--on-brand);
    font-weight: var(--font-weight-7);
    line-height: 1;
  }
  .title {
    padding-inline-end: var(--size-5);
    font-weight: var(--font-weight-7);
    font-size: var(--font-size-3);
  }
  .details {
    color: var(--text-muted);
    font-size: var(--font-size-1);
  }
</style>

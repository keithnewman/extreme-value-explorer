<!-- A LaTeX formula, rendered with KaTeX. (Not called "Math", which would hide JavaScript's Math object.) -->
<script lang="ts">
  import katex from 'katex';
  import { scrollRegion } from '../scrollRegion';

  let { tex, display = false }: { tex: string; display?: boolean } = $props();

  let html = $derived(
    katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: 'ignore' }),
  );
</script>

{#if display}
  <div class="display" {@attach scrollRegion('Formula (scrolls sideways)')}>{@html html}</div>
{:else}
  <span>{@html html}</span>
{/if}

<style>
  /* Long formulas scroll sideways on narrow screens rather than overflowing. */
  .display {
    overflow-x: auto;
    overflow-y: hidden;
    padding-block: var(--size-1);
  }
</style>

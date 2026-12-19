<!--
  The whole app: the start page, or the analysis pages with their navigation.
-->
<script lang="ts">
  import CompareStage from './lib/components/CompareStage.svelte';
  import CurrentDataBar from './lib/components/CurrentDataBar.svelte';
  import ExploreStage from './lib/components/ExploreStage.svelte';
  import ModelStage from './lib/components/ModelStage.svelte';
  import ModelTabs from './lib/components/ModelTabs.svelte';
  import PrevNext from './lib/components/PrevNext.svelte';
  import StageNav from './lib/components/StageNav.svelte';
  import StartPage from './lib/components/StartPage.svelte';
  import { app, pageTitle, syncWithAddressBar } from './lib/state.svelte';
  import { theme } from './lib/theme.svelte';

  syncWithAddressBar();

  const model = $derived(app.models.find((m) => m.id === app.page));

  $effect(() => {
    document.title = `${pageTitle(app.page)} · Extreme Value Explorer`;
  });
</script>

<header class="site-header">
  <div class="content">
    <p class="site-title">Extreme Value Explorer</p>
    <p class="tagline">How likely are extreme events?</p>
    <button type="button" class="theme-toggle" aria-pressed={theme.dark} onclick={() => theme.toggle()}>
      <span aria-hidden="true">{theme.dark ? '☾' : '☀'}</span> Dark mode
    </button>
  </div>
</header>

<main class="content">
  {#if app.page === 'start' || !app.dataset}
    <h1 class="visually-hidden" tabindex="-1">Choose some data</h1>
    <StartPage />
  {:else}
    <div class="analysis-nav">
      <CurrentDataBar />
      <StageNav />
    </div>

    <!-- {#key} gives each page a fresh start (e.g. new calculator values). -->
    {#key app.page}
      {#if app.page === 'explore'}
        <ExploreStage dataset={app.dataset} />
      {:else if app.page === 'relative-frequency' && app.relativeFrequency}
        <ModelStage model={app.relativeFrequency} />
      {:else if app.page === 'compare' && app.relativeFrequency}
        <CompareStage relativeFrequency={app.relativeFrequency} models={app.models} />
      {:else if model}
        <div class="models-heading">
          <ModelTabs />
        </div>
        <ModelStage {model} />
      {/if}
    {/key}

    <PrevNext />
  {/if}
</main>

<footer class="site-footer">
  <div class="content">
    <p>
      Extreme Value Explorer, by Keith Newman. Free software under the
      <a href="https://www.gnu.org/licenses/gpl-3.0.html">GNU GPL v3</a>. Everything runs in your
      browser: your data never leaves your device.
    </p>
  </div>
</footer>

<style>
  .content {
    max-inline-size: var(--content-width);
    margin-inline: auto;
    padding-inline: var(--size-4);
  }
  .site-header {
    --focus: white; /* the usual focus colour doesn't show on the header */
    background: var(--header-bg);
    color: white;
    padding-block: var(--size-3);
  }
  .site-header .content {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: var(--size-1) var(--size-4);
  }
  .site-title {
    margin: 0;
    font-size: var(--font-size-5);
    font-weight: var(--font-weight-8);
  }
  .tagline {
    margin: 0;
    opacity: 0.85;
  }
  .theme-toggle {
    margin-inline-start: auto;
    align-self: center;
    min-block-size: 2.75rem;
    padding-inline: var(--size-3);
    border: 2px solid white;
    border-radius: var(--radius);
    background: transparent;
    color: white;
    font: inherit;
    cursor: pointer;
  }
  .theme-toggle:hover {
    background: rgb(255 255 255 / 0.15);
  }
  main {
    padding-block: var(--size-5) var(--size-8);
  }
  .analysis-nav {
    display: grid;
    gap: var(--size-3);
    margin-block-end: var(--size-5);
  }
  .models-heading {
    margin-block-end: var(--size-2);
  }
  .site-footer {
    border-block-start: 1px solid var(--border);
    background: var(--surface);
    color: var(--text-muted);
    font-size: var(--font-size-1);
    padding-block: var(--size-4);
  }
</style>

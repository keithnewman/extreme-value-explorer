/**
 * App-wide state. This plays the part of the reactive graph in the Shiny
 * server.R: `$state` values are like `reactiveVal()`, `$derived` values are
 * like `reactive()`, and recalculate automatically when what they read changes.
 */
import { DataError, Dataset } from './data/Dataset';
import { demoDatasets, findDemo } from './data/demoData';
import { parseFile, parseText, type ParseResult } from './data/parse';
import { fitModels, RelativeFrequency, type EVModel } from './models';

export type Source = 'demo' | 'manual' | 'file';

/** The pages after the start page, in the guided order. */
export const pages = [
  { id: 'explore', title: 'Explore the data', stage: 1 },
  { id: 'relative-frequency', title: 'Relative frequency', stage: 2 },
  { id: 'gumbel', title: 'Gumbel model', stage: 3 },
  { id: 'gev', title: 'GEV model', stage: 3 },
  { id: 'normal', title: 'Normal model', stage: 3 },
  { id: 'exponential', title: 'Exponential model', stage: 3 },
  { id: 'gamma', title: 'Gamma model', stage: 3 },
  { id: 'compare', title: 'Compare the models', stage: 4 },
] as const;

export type PageId = 'start' | (typeof pages)[number]['id'];

const isPageId = (id: string): id is PageId => id === 'start' || pages.some((p) => p.id === id);

class AppState {
  // ----- What the user has chosen -----
  source = $state<Source>('demo');
  demoId = $state(demoDatasets[0].id);
  /** Typed-in data, exactly as typed. */
  manualText = $state('');
  /** An uploaded file's name and contents. */
  file = $state<{ name: string; text: string } | null>(null);
  /** What separates values in the uploaded file ('' = any white space). */
  separator = $state('');
  dataType = $state(demoDatasets[0].type);
  units = $state(demoDatasets[0].units);
  timeframe = $state('year');
  page = $state<PageId>('start');

  // ----- Worked out from the choices -----
  demo = $derived(findDemo(this.demoId) ?? demoDatasets[0]);
  #parsed: ParseResult = $derived.by(() => {
    if (this.source === 'manual') return parseText(this.manualText);
    if (this.source === 'file' && this.file) return parseFile(this.file.text, this.separator);
    return { values: [], dropped: 0 };
  });
  values = $derived(this.source === 'demo' ? this.demo.values : this.#parsed.values);
  /** How many typed or uploaded entries weren't numbers and were left out. */
  dropped = $derived(this.source === 'demo' ? 0 : this.#parsed.dropped);

  /** The dataset, or an error message explaining why the data can't be used. */
  #data = $derived.by((): { dataset: Dataset | null; error: string | null } => {
    try {
      return { dataset: new Dataset(this.values), error: null };
    } catch (e) {
      return { dataset: null, error: e instanceof DataError ? e.message : String(e) };
    }
  });
  dataset = $derived(this.#data.dataset);
  dataError = $derived(this.#data.error);

  relativeFrequency = $derived(this.dataset ? new RelativeFrequency(this.dataset) : null);
  models: EVModel[] = $derived(this.dataset ? fitModels(this.dataset) : []);

  // ----- Actions -----
  chooseDemo(id: string) {
    const demo = findDemo(id);
    if (!demo) return;
    this.source = 'demo';
    this.demoId = id;
    this.dataType = demo.type;
    this.units = demo.units;
    this.timeframe = 'year';
  }

  goTo(page: PageId) {
    this.page = page === 'start' || this.dataset ? page : 'start';
  }
}

export const app = new AppState();

// ----- Links: keep the page (and demo dataset) in the address bar -----
// e.g. #gev?data=wave-height, so a teacher can share a link to a given page.

/** The link to a page, e.g. "#gev?data=wave-height". */
export function hashFor(page: PageId): string {
  const data = app.source === 'demo' ? `?data=${app.demoId}` : '';
  return `#${page}${data}`;
}

function readHash() {
  const [page, query] = window.location.hash.slice(1).split('?');
  const demoId = new URLSearchParams(query).get('data');
  if (demoId && findDemo(demoId) && (app.source !== 'demo' || app.demoId !== demoId)) {
    app.chooseDemo(demoId);
  }
  // Without data (e.g. typed-in data lost on reload), go back to the start page.
  const wanted = page && isPageId(page) ? page : 'start';
  app.page = wanted !== 'start' && (!app.dataset || (!demoId && app.source === 'demo')) ? 'start' : wanted;
}

/** The page before and after `page` in the guided order. */
export function neighbours(page: PageId): { previous: PageId | null; next: PageId | null } {
  const i = pages.findIndex((p) => p.id === page);
  if (i < 0) return { previous: null, next: pages[0].id };
  return {
    previous: i === 0 ? 'start' : pages[i - 1].id,
    next: i === pages.length - 1 ? null : pages[i + 1].id,
  };
}

export const pageTitle = (page: PageId) =>
  page === 'start' ? 'Choose data' : pages.find((p) => p.id === page)!.title;

/** Call once at start-up, from inside a component (it uses $effect). */
export function syncWithAddressBar() {
  readHash();
  window.addEventListener('hashchange', readHash);
  let lastPage = app.page;
  $effect(() => {
    const hash = hashFor(app.page);
    const newPage = app.page !== lastPage;
    lastPage = app.page;
    if (newPage) {
      window.scrollTo({ top: 0 });
      // Move focus to the new page's heading so screen readers announce it.
      // (preventScroll: the scrollTo above has already dealt with scrolling.)
      document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
    }
    if (window.location.hash === hash) return;
    // A new page gets a history entry (so Back works); a new dataset on the same page doesn't.
    if (newPage) history.pushState(null, '', hash);
    else history.replaceState(null, '', hash);
  });
}

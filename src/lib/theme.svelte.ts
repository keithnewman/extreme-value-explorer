/**
 * Light and dark mode.
 *
 * By default the app follows the device's setting. Choosing light or dark with
 * the header button overrides that and is remembered for next time. The CSS
 * does the switching (see global.css); this module tells it which mode to use
 * and lets the charts, which Plotly colours itself, follow along.
 */

export type ThemeChoice = 'system' | 'light' | 'dark';

const storageKey = 'theme';
const darkQuery = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null;

function readStoredChoice(): ThemeChoice {
  try {
    const stored = localStorage.getItem(storageKey);
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  } catch {
    return 'system'; // Storage can be blocked (e.g. some private browsing modes)
  }
}

class Theme {
  choice = $state<ThemeChoice>(readStoredChoice());
  systemDark = $state(darkQuery?.matches ?? false);
  /** Whether the page is currently shown in dark mode. */
  dark = $derived(this.choice === 'system' ? this.systemDark : this.choice === 'dark');

  constructor() {
    darkQuery?.addEventListener('change', (event) => (this.systemDark = event.matches));
  }

  set(choice: ThemeChoice) {
    this.choice = choice;
    // index.html applies a stored choice before the page first draws, to avoid a flash.
    if (choice === 'system') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = choice;
    try {
      if (choice === 'system') localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, choice);
    } catch {
      // Not remembered, but still applied for this visit.
    }
  }

  toggle() {
    this.set(this.dark ? 'light' : 'dark');
  }
}

export const theme = new Theme();

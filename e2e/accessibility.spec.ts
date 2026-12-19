/**
 * Accessibility checks in a real browser.
 *
 * - An axe scan of every page, in light and dark mode, for WCAG 2.2 A and AA
 *   problems that can be found automatically: colour contrast, missing labels
 *   and names, heading order, ARIA misuse and so on.
 * - Keyboard and screen reader behaviour that axe can't see: where focus goes
 *   when the page changes, scrolling boxes that can be reached from the
 *   keyboard, the calculators' announcements, and the light/dark mode button.
 *
 * What can't be tested automatically, and needs checking by hand now and then:
 * how the page sounds in a real screen reader, and whether focus outlines
 * are easy to see.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];
const data = '?data=wave-height';

/** Run axe on the page and fail with a readable list of any problems. */
async function expectNoViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(wcagTags)
    .exclude('iframe') // The Google Maps embed isn't ours to fix
    .analyze();
  const problems = results.violations.map(
    (v) => `${v.id}: ${v.help}\n${v.nodes.map((n) => `    ${n.target.join(' ')}: ${n.failureSummary}`).join('\n')}`,
  );
  expect(problems, problems.join('\n\n')).toEqual([]);
}

/** Wait until every chart on the page has been drawn (Plotly is loaded on demand). */
async function waitForCharts(page: Page) {
  const charts = page.locator('.plot');
  const count = await charts.count();
  for (let i = 0; i < count; i++) await charts.nth(i).locator('.main-svg').first().waitFor();
}

const pages: { name: string; path: string; setUp?: (page: Page) => Promise<void> }[] = [
  { name: 'start page with a demo dataset', path: '' },
  {
    name: 'start page with typed-in data, a warning and an error',
    path: '',
    setUp: async (page) => {
      await page.getByRole('button', { name: /Type in your own/ }).click();
      await page.getByLabel('Type or paste your data').fill('5, x');
      await expect(page.getByText('Warning:')).toBeVisible();
      await expect(page.getByText('Error:')).toBeVisible();
    },
  },
  {
    name: 'start page with file upload',
    path: '',
    setUp: (page) => page.getByRole('button', { name: /Upload a file/ }).click(),
  },
  { name: 'explore the data', path: `#explore${data}` },
  { name: 'relative frequency', path: `#relative-frequency${data}` },
  { name: 'Gumbel model', path: `#gumbel${data}` },
  {
    name: 'GEV model, with standard errors and the relative frequency overlay',
    path: `#gev${data}`,
    setUp: async (page) => {
      await page.getByLabel(/Show standard errors/).check();
      await page.getByLabel(/Overlay the relative frequency/).check();
      await page.getByLabel('Show the standard error').check();
    },
  },
  { name: 'compare the models', path: `#compare${data}` },
];

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`axe scan in ${colorScheme} mode`, () => {
    test.use({ colorScheme });

    for (const { name, path, setUp } of pages) {
      test(name, async ({ page }) => {
        await page.goto(path);
        await setUp?.(page);
        await waitForCharts(page);
        await expectNoViolations(page);
      });
    }
  });
}

test.describe('light and dark mode button', () => {
  test.use({ colorScheme: 'light' });

  test('switches to dark mode, remembers it, and passes the axe scan', async ({ page }) => {
    await page.goto(`#gumbel${data}`);
    const button = page.getByRole('button', { name: 'Dark mode' });
    await expect(button).toHaveAttribute('aria-pressed', 'false');

    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    // Remembered after a reload, even though the device is set to light mode
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('button', { name: 'Dark mode' })).toHaveAttribute('aria-pressed', 'true');
    await waitForCharts(page);
    await expectNoViolations(page);
  });
});

test.describe('focus when changing page', () => {
  test('stays put when the page first loads', async ({ page }) => {
    await page.goto(`#explore${data}`);
    await expect(page.locator('main h1')).not.toBeFocused();
  });

  test('moves to the new page’s heading', async ({ page }) => {
    await page.goto(`#explore${data}`);
    await page.getByRole('link', { name: /^Next:/ }).press('Enter');
    const heading = page.locator('main h1');
    await expect(heading).toHaveText(/Relative frequency/i);
    await expect(heading).toBeFocused();
  });

  test('moves to the heading when choosing a model tab', async ({ page }) => {
    await page.goto(`#gumbel${data}`);
    await page.getByRole('navigation', { name: 'Probability models' }).getByRole('link', { name: 'GEV' }).click();
    await expect(page.locator('main h1')).toBeFocused();
    await expect(page.locator('main h1')).toContainText('Generalised Extreme Value');
  });
});

test.describe('scrolling boxes', () => {
  test('a long table can be reached and scrolled from the keyboard', async ({ page }) => {
    await page.goto(`#gumbel${data}`);
    const region = page.getByRole('region', { name: 'Table of probabilities' });
    await expect(region).toHaveAttribute('tabindex', '0');

    await region.focus();
    await page.keyboard.press('PageDown');
    await expect.poll(() => region.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  });

  test('a table that fits stays out of the tab order', async ({ page }) => {
    await page.goto(`#compare${data}`);
    await expect(page.getByRole('heading', { name: 'Return levels' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Return levels' })).toHaveCount(0);
  });

  test('a formula that is too wide for a phone can be reached from the keyboard', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(`#gev${data}`);
    await expect(page.getByRole('region', { name: 'Formula (scrolls sideways)' }).first()).toHaveAttribute(
      'tabindex',
      '0',
    );
  });
});

test.describe('calculators', () => {
  test('the probability slider says its value with units, and the answer is announced', async ({ page }) => {
    await page.goto(`#gumbel${data}`);
    const slider = page.getByRole('slider', { name: 'Choose a wave height' });
    const conclusion = page.locator('.conclusion', { hasText: 'chance' });
    await expect(conclusion).toHaveAttribute('aria-live', 'polite');

    await expect(slider).toHaveAttribute('aria-valuetext', / ft$/);
    const valueBefore = await slider.getAttribute('aria-valuetext');
    const answerBefore = await conclusion.textContent();

    await slider.focus();
    for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowRight');
    await expect(slider).not.toHaveAttribute('aria-valuetext', valueBefore!);
    await expect(conclusion).not.toHaveText(answerBefore!);
  });

  test('the return period slider says its value in words, and the answer is announced', async ({ page }) => {
    await page.goto(`#gumbel${data}`);
    const slider = page.getByRole('slider', { name: /Plan for an event/ });
    await expect(slider).toHaveAttribute('aria-valuetext', 'once every 100 years');
    await expect(page.locator('.conclusion', { hasText: 'sea wall' })).toHaveAttribute('aria-live', 'polite');

    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect(slider).toHaveAttribute('aria-valuetext', 'once every 101 years');
  });
});

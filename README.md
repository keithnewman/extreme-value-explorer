# Extreme Value Explorer

An interactive teaching tool for 14–18 year olds about the statistics of extreme
events. How high should a sea wall be to protect against a "once in 100 years"
storm? Students choose a dataset (or enter their own), fit probability models to
it, and use them to estimate exceedance probabilities and return levels.

It runs entirely in the browser, so it can be hosted as static files (for
example on GitHub Pages) and data never leaves the user's device.

This is a rewrite of the [Shiny app](https://github.com/keithnewman/extreme-value)
in Svelte and TypeScript. The R package remains the reference implementation
that the tests check against.

## Working on the app

You need [Node.js](https://nodejs.org/) 22 or later.

```sh
npm install        # once, to install dependencies
npm run dev        # run locally at http://localhost:5173, reloading on changes
npm test           # run the tests
npm run check      # check types
npm run build      # build the site into dist/
npm run preview    # serve the built site locally
```

## How the code is organised

```
src/
  main.ts, App.svelte     Entry point; the start page or the analysis pages
  styles/                 Site-wide CSS (Open Props design tokens) and layout patterns
  lib/
    stats/                Numerical building blocks (no Svelte here)
      nelderMead.ts         Optimiser for maximum likelihood (replaces R's nlm)
      hessian.ts            Numerical second derivatives, for standard errors
      gamma.ts              Gamma distribution CDF and quantile
      pretty.ts             Port of R's pretty(), for table breakpoints
      describe.ts           Mean, sd, quantiles (via d3-array)
    data/                 Datasets: validation, parsing typed text and files, demo data
    models/               One class per model (ports of the R6 classes)
      EVModel.ts            Base class: fitting, standard errors, tables
      descriptions.ts       Plain-English descriptions for students
    state.svelte.ts       App-wide state (like Shiny's reactive values)
    components/           Svelte components for each part of the page
tests/                    Vitest tests, and fixtures generated from the R code
scripts/make-fixtures.R   Regenerates the fixtures from the R package
```

The model classes are plain TypeScript with no Svelte code, so the maths can be
read, tested and changed without knowing anything about the UI.

### Adding or changing a model

1. Edit or add a class in `src/lib/models/`, extending `EVModel`.
2. Add its description to `src/lib/models/descriptions.ts`.
3. For a new model, add it to `fitModels()` in `src/lib/models/index.ts`, to
   `pages` in `src/lib/state.svelte.ts`, to `ModelTabs.svelte`, and give it a
   colour in `src/lib/chartTheme.ts`.

## Tests

The tests compare every model with the original R code's results for the seven
demo datasets and two others: fitted parameters, log-likelihoods, standard
errors, probability tables and return levels. To regenerate the fixtures after
changing the R code (needs R with the packages listed in the script):

```sh
npm run fixtures   # assumes the R package is checked out at ../extreme.value
```

Where the R code has known bugs, the fixtures also record corrected values, and
the tests check against those (see `scripts/make-fixtures.R`).

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which checks types, runs
the tests, builds the site and publishes it to GitHub Pages. One-off setup: in
the repository's **Settings › Pages**, set **Source** to **GitHub Actions**.

## Licence

GNU General Public License v3.0 or later. See [LICENSE.md](LICENSE.md).

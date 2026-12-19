/// <reference types="vitest/config" />
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  // Relative paths, so the built site works from any folder (e.g. GitHub Pages).
  base: './',
  plugins: [svelte()],
  build: {
    // Plotly is ~1.3 MB minified; it is loaded separately, only when a chart is shown.
    chunkSizeWarningLimit: 1500,
  },
  test: {
    include: ['tests/**/*.test.ts'],
  },
});

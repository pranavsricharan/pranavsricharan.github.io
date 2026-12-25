// @ts-check
import { defineConfig } from 'astro/config';

// Served at the root of the user site, so no `base` is needed.
// https://docs.astro.build/en/guides/deploy/github/
export default defineConfig({
  site: 'https://pranavsricharan.github.io',
  trailingSlash: 'ignore',
});

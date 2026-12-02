// @ts-check
import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';

export default defineConfig({
  site: 'https://portail.mairie-bangui.cf',
  integrations: [svelte()],
  devToolbar: { enabled: false },
  prefetch: { prefetchAll: false, defaultStrategy: 'tap' },
  build: { inlineStylesheets: 'auto' },
  compressHTML: true,
});

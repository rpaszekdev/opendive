import { fileURLToPath } from 'node:url';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';
import { ACCOUNT_PATH, SITE_URL } from './src/config';
import { CLUSTER_IDS } from './src/data/clusters';
import { scanContent } from './src/lib/content-scan';
import { buildSitemapPlan } from './src/lib/sitemap-plan';

const FONT_DIR = './src/assets/fonts';
const local = fontProviders.local();
/** One static file per weight, self-hosted (both families are under the SIL Open Font License). */
const variant = (file: string, weight: number) => ({
  src: [`${FONT_DIR}/${file}.woff`] as [string],
  weight,
  style: 'normal' as const,
});

const contentDir = fileURLToPath(new URL('./src/content', import.meta.url));
const sitemapPlan = buildSitemapPlan(scanContent(contentDir, CLUSTER_IDS), CLUSTER_IDS, SITE_URL);

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  vite: {
    build: {
      // CSS only. The default floor (Safari 16.4) writes media queries as `width <= 860px`,
      // which older Safari skips whole, so an iPhone on iOS 15 got the desktop layout; it
      // also left out the -webkit- name that Safari before 18 needs for the header's blur.
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari15', 'ios15'],
    },
  },
  fonts: [
    {
      provider: local,
      name: 'DM Sans',
      cssVariable: '--font-sans',
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [variant('DMSans_400Regular', 400), variant('DMSans_700Bold', 700)],
      },
    },
    {
      provider: local,
      name: 'Caveat',
      cssVariable: '--font-hand',
      fallbacks: ['cursive'],
      options: {
        variants: [variant('Caveat_400Regular', 400), variant('Caveat_700Bold', 700)],
      },
    },
  ],
  integrations: [
    sitemap({
      // Drafts and hubs with nothing published stay out; see src/lib/sitemap-plan.ts.
      filter: (page) => !sitemapPlan.excluded.has(page) && page !== SITE_URL + ACCOUNT_PATH,
      serialize: (item) => {
        const lastmod = sitemapPlan.lastmod.get(item.url);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
});

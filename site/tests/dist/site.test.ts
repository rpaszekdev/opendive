/**
 * Checks on the built site (dist/). Run `npm run build` first.
 * These guard the SEO base on every page, however many pages are added.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { ACCOUNT_PATH, CTA_HREF, OG_IMAGE_PATH, PRICING_PATH, REPO_URL, SITE_URL } from '../../src/config';
import { CLUSTER_IDS } from '../../src/data/clusters';
import { DESCRIPTION_MAX, TITLE_MAX } from '../../src/lib/page-schema';
import {
  all,
  builtFiles,
  builtPages,
  canonicalOf,
  distExists,
  h1Count,
  internalLinks,
  isNoindex,
  metaName,
  metaProperty,
  readDist,
  schemaNodes,
  sitemapUrls,
  titleOf,
  typesOf,
  type BuiltPage,
} from './helpers';

const NOT_FOUND = '/404.html';
const HOME = '/';
/** The site must not say that DeepSeek is the default model, or price a task in cents: neither is in the app. */
const DEFAULT_MODEL_CLAIM = /deepseek[^.<]{0,60}\bdefault\b|\bdefault\b[^.<]{0,60}deepseek/i;
const COST_CLAIM = /costs? cents|cents per task/i;
const CONTENT_PAGE = new RegExp(`^/(?:${CLUSTER_IDS.join('|')})/[^/]+/$`);
const HUB_PAGE = new RegExp(`^/(?:${CLUSTER_IDS.join('|')})/$`);

let pages: BuiltPage[] = [];
let files = new Set<string>();

beforeAll(() => {
  if (!distExists()) {
    throw new Error('dist/ is missing. Run `npm run build` before `npm run test:dist`.');
  }
  pages = builtPages();
  files = builtFiles();
});

const page = (path: string) => {
  const found = pages.find((candidate) => candidate.path === path);
  if (!found) throw new Error(`No built page at ${path}`);
  return found;
};

describe('every page', () => {
  it('exists in a sensible number', () => {
    expect(pages.length).toBeGreaterThanOrEqual(3 + CLUSTER_IDS.length);
  });

  it('has exactly one title, description and h1', () => {
    for (const { path, html } of pages) {
      expect(titleOf(html), `${path} title`).toHaveLength(1);
      expect(metaName(html, 'description'), `${path} description`).toHaveLength(1);
      expect(h1Count(html), `${path} h1`).toBe(1);
    }
  });

  it('keeps title and description inside the limits', () => {
    for (const { path, html } of pages) {
      expect(titleOf(html)[0]?.length, `${path} title length`).toBeLessThanOrEqual(TITLE_MAX);
      expect(metaName(html, 'description')[0]?.length, `${path} description length`).toBeLessThanOrEqual(
        DESCRIPTION_MAX,
      );
    }
  });

  it('has a unique title and a unique description', () => {
    const titles = pages.map(({ html }) => titleOf(html)[0]);
    const descriptions = pages.map(({ html }) => metaName(html, 'description')[0]);
    expect(new Set(titles).size).toBe(pages.length);
    expect(new Set(descriptions).size).toBe(pages.length);
  });

  it('has a canonical URL on the production origin that matches its path', () => {
    for (const { path, html } of pages.filter((candidate) => candidate.path !== NOT_FOUND)) {
      expect(canonicalOf(html), `${path} canonical`).toEqual([`${SITE_URL}${path}`]);
      expect(metaProperty(html, 'og:url'), `${path} og:url`).toEqual([`${SITE_URL}${path}`]);
    }
  });

  it('has Open Graph and Twitter tags that repeat the title and description', () => {
    for (const { path, html } of pages) {
      const title = titleOf(html)[0];
      const description = metaName(html, 'description')[0];
      expect(metaProperty(html, 'og:title'), `${path} og:title`).toEqual([title]);
      expect(metaProperty(html, 'og:description'), `${path} og:description`).toEqual([description]);
      expect(metaProperty(html, 'og:image'), `${path} og:image`).toEqual([`${SITE_URL}${OG_IMAGE_PATH}`]);
      expect(metaProperty(html, 'og:image:width')).toEqual(['1200']);
      expect(metaProperty(html, 'og:image:height')).toEqual(['630']);
      expect(metaName(html, 'twitter:card'), `${path} twitter:card`).toEqual(['summary_large_image']);
      expect(metaName(html, 'twitter:title')).toEqual([title]);
      expect(metaName(html, 'twitter:image')).toEqual([`${SITE_URL}${OG_IMAGE_PATH}`]);
    }
  });

  it('carries valid JSON-LD with Organization and WebSite', () => {
    for (const { path, html } of pages) {
      const types = typesOf(html);
      expect(types, `${path} schema`).toContain('Organization');
      expect(types, `${path} schema`).toContain('WebSite');
    }
  });

  it('links only to pages that were built', () => {
    for (const { path, html } of pages) {
      for (const href of internalLinks(html)) {
        expect(files.has(href.split('?')[0]), `${path} links to ${href}`).toBe(true);
      }
    }
  });

  it('declares its language and viewport', () => {
    for (const { path, html } of pages) {
      expect(html, path).toContain('<html lang="en">');
      expect(metaName(html, 'viewport'), path).toHaveLength(1);
    }
  });

  it('has the header, with the main button, the GitHub link and the name in its own span', () => {
    for (const { path, html } of pages) {
      const header = html.match(/<header class="site-header">[\s\S]*?<\/header>/)?.[0] ?? '';
      expect(header, `${path} header`).toContain('<div class="head-pill">');
      expect(header, `${path} name`).toContain('<span class="word">');
      expect(header, `${path} main button`).toContain(`href="${CTA_HREF}"`);
      expect(header, `${path} GitHub link`).toContain(`<a class="repo" href="${REPO_URL}" rel="noopener"`);
      expect(header, `${path} GitHub link text`).toContain('<span>GitHub</span></a>');
      // "Try the demo" belongs to the page that has the demo.
      expect(header.includes('data-try'), `${path} demo button`).toBe(path === HOME);
    }
  });
});

describe('home page', () => {
  it('describes the app as free software for macOS', () => {
    const app = schemaNodes(page(HOME).html).find((node) => node['@type'] === 'SoftwareApplication');
    expect(app).toBeDefined();
    expect(app?.operatingSystem).toBe('macOS');
    expect(app?.offers?.price).toBe(0);
    expect(app).not.toHaveProperty('aggregateRating');
  });

  it('shows every question its FAQPage lists', () => {
    const { html } = page(HOME);
    const faq = schemaNodes(html).find((node) => node['@type'] === 'FAQPage');
    expect(faq?.mainEntity.length).toBeGreaterThan(0);
    const shown = all(html, /<summary>([^<]*)</g);
    for (const question of faq?.mainEntity ?? []) {
      expect(shown).toContain(question.name);
    }
  });

  it('names cursor artwork that was built, for its scripts', () => {
    const link = page(HOME).html.match(/<link rel="preload" as="image" href="([^"]+)" data-cursor data-task="([^"]+)"/);
    expect(link).not.toBeNull();
    for (const href of link?.slice(1) ?? []) {
      expect(files.has(href), `${href} is named in <head> but missing from dist/`).toBe(true);
    }
    // No other page animates the cursor, so none should fetch the sprite.
    for (const other of pages.filter((candidate) => candidate.path !== HOME)) {
      expect(other.html, other.path).not.toContain('data-cursor');
    }
  });

  it('is indexable and links to the download page', () => {
    const { html } = page(HOME);
    expect(isNoindex(html)).toBe(false);
    expect(internalLinks(html)).toContain('/download/');
  });

  it('makes no claim about a default model or a cost per task', () => {
    for (const { path, html } of pages) {
      // An article may name DeepSeek as one model among others. Of the site's own pages only pricing does:
      // it has to say where the screen goes on our requests.
      if (!CONTENT_PAGE.test(path) && path !== PRICING_PATH) expect(html, path).not.toMatch(/deepseek/i);
      expect(html, path).not.toMatch(DEFAULT_MODEL_CLAIM);
      expect(html, path).not.toMatch(COST_CLAIM);
    }
  });
});

describe('content pages', () => {
  const contentPages = () => pages.filter((candidate) => CONTENT_PAGE.test(candidate.path));

  it('exist for the samples: two per cluster', () => {
    for (const cluster of CLUSTER_IDS) {
      const inCluster = contentPages().filter((candidate) => candidate.path.startsWith(`/${cluster}/`));
      expect(inCluster.length, cluster).toBeGreaterThanOrEqual(2);
    }
  });

  it('carry BreadcrumbList and Article', () => {
    for (const { path, html } of contentPages()) {
      const types = typesOf(html);
      expect(types, path).toContain('BreadcrumbList');
      expect(types, path).toContain('Article');
    }
  });

  it('carry FAQPage exactly when they show a FAQ', () => {
    for (const { path, html } of contentPages()) {
      const showsFaq = html.includes('<section id="faq"');
      expect(typesOf(html).includes('FAQPage'), path).toBe(showsFaq);
    }
  });

  it('show the hub link, the updated date and the article template parts', () => {
    for (const { path, html } of contentPages()) {
      const hub = `/${path.split('/')[1]}/`;
      expect(html, path).toMatch(new RegExp(`<p class="byline"[^>]*>\\s*<a href="${hub}"`));
      expect(html, path).toMatch(/Updated <time datetime="\d{4}-\d{2}-\d{2}">/);
      expect(html, path).toContain('class="prose answer"');
    }
  });

  it('place the comparison table right after the opening answer', () => {
    const { html } = page('/compare/opendive-vs-openai-skydive/');
    const answer = html.indexOf('class="prose answer"');
    const table = html.indexOf('<section class="matrix"');
    const firstHeading = html.indexOf('<h2 id="', answer);
    expect(answer).toBeGreaterThan(-1);
    expect(table).toBeGreaterThan(answer);
    expect(firstHeading).toBeGreaterThan(table);
  });

  it('build the recipe link from the repo field', () => {
    const { html } = page('/use-cases/figma/');
    expect(html).toContain(
      'href="https://github.com/rpaszekdev/opendive/blob/main/guides/use-cases/figma.md"',
    );
    expect(html).toContain('Recipe on GitHub');
  });

  it('list a table of contents that points at real ids', () => {
    for (const { path, html } of contentPages()) {
      const toc = html.match(/<nav class="contents"[\s\S]*?<\/nav>/)?.[0] ?? '';
      for (const [, id] of toc.matchAll(/href="#([^"]+)"/g)) {
        expect(html.includes(`id="${id}"`), `${path} #${id}`).toBe(true);
      }
    }
  });
});

describe('drafts, hubs and the sitemap', () => {
  it('keeps noindex pages out of the sitemap', () => {
    const inSitemap = new Set(sitemapUrls());
    for (const { path } of pages.filter((candidate) => isNoindex(candidate.html))) {
      expect(inSitemap.has(`${SITE_URL}${path}`), `${path} is noindex`).toBe(false);
    }
  });

  it('lists every indexable page in the sitemap, and nothing else', () => {
    const indexable = pages
      .filter((candidate) => candidate.path !== NOT_FOUND && !isNoindex(candidate.html))
      .map((candidate) => `${SITE_URL}${candidate.path}`)
      .sort();
    expect([...sitemapUrls()].sort()).toEqual(indexable);
  });

  it('builds a hub for every cluster', () => {
    for (const cluster of CLUSTER_IDS) {
      expect(HUB_PAGE.test(page(`/${cluster}/`).path)).toBe(true);
    }
  });

  it('never links a noindex page from an indexable one', () => {
    const noindex = new Set(pages.filter((candidate) => isNoindex(candidate.html)).map((candidate) => candidate.path));
    const hubs = new Set(CLUSTER_IDS.map((cluster) => `/${cluster}/`));
    for (const { path, html } of pages.filter((candidate) => !isNoindex(candidate.html))) {
      // Hubs are linked from the footer even while they are still empty, and the account page is for people, not for search.
      const bad = internalLinks(html).filter((href) => noindex.has(href) && !hubs.has(href) && href !== ACCOUNT_PATH);
      expect(bad, `${path} links to noindex pages`).toEqual([]);
    }
  });

  it('serves a 404 page that is noindex and has no canonical', () => {
    const { html } = page(NOT_FOUND);
    expect(isNoindex(html)).toBe(true);
    expect(canonicalOf(html)).toEqual([]);
  });
});

describe('text files', () => {
  it('robots.txt allows everyone and names the AI crawlers', () => {
    const robots = readDist('robots.txt');
    expect(robots).toContain('User-agent: *\nAllow: /');
    for (const agent of ['GPTBot', 'ClaudeBot', 'PerplexityBot']) {
      expect(robots).toContain(`User-agent: ${agent}\nAllow: /`);
    }
    expect(robots).not.toMatch(/^Disallow:/m);
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap-index.xml`);
  });

  it('llms.txt links only to indexable pages on this site', () => {
    const llms = readDist('llms.txt');
    expect(llms.startsWith('# OpenDive\n')).toBe(true);
    const noindex = new Set(
      pages.filter((candidate) => isNoindex(candidate.html)).map((candidate) => `${SITE_URL}${candidate.path}`),
    );
    const linked = [...llms.matchAll(/\]\((https:\/\/opendive\.sh[^)]*)\)/g)].map((match) => match[1] as string);
    expect(linked.length).toBeGreaterThan(0);
    for (const url of linked) {
      expect(noindex.has(url), `${url} is noindex`).toBe(false);
      expect(files.has(new URL(url).pathname), `${url} was not built`).toBe(true);
    }
  });
});

describe('brand assets', () => {
  it('ships every icon and the manifest that <head> points at', () => {
    const hrefs = all(page(HOME).html, /<link rel="(?:icon|apple-touch-icon|manifest)" href="([^"]*)"/g);
    expect(hrefs).toEqual(['/favicon.ico', '/favicon-32.png', '/apple-touch-icon.png', '/site.webmanifest']);
    for (const href of hrefs) {
      expect(files.has(href), `${href} is referenced in <head> but missing from dist/`).toBe(true);
    }
  });

  it('ships the icons the manifest lists, and the share image', () => {
    const manifest = JSON.parse(readDist('site.webmanifest')) as { icons: { src: string }[] };
    expect(manifest.icons.length).toBeGreaterThan(0);
    for (const asset of [...manifest.icons.map((icon) => icon.src), OG_IMAGE_PATH]) {
      expect(files.has(asset), `${asset} is missing from dist/`).toBe(true);
    }
  });
});

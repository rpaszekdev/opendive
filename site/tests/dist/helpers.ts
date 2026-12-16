import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The built site. DIST_DIR points the checks at a build made elsewhere (`astro build --outDir`). */
export const DIST = process.env.DIST_DIR ?? fileURLToPath(new URL('../../dist', import.meta.url));

export interface BuiltPage {
  /** Root-relative URL path, for example "/compare/openai-skydive/". */
  readonly path: string;
  readonly html: string;
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

function toUrlPath(file: string): string {
  const rel = relative(DIST, file).split(sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return `/${rel.slice(0, -'index.html'.length)}`;
  return `/${rel}`;
}

export function distExists(): boolean {
  return existsSync(join(DIST, 'index.html'));
}

export function readDist(path: string): string {
  return readFileSync(join(DIST, path), 'utf8');
}

export function builtPages(): BuiltPage[] {
  return walk(DIST)
    .filter((file) => file.endsWith('.html'))
    .map((file) => ({ path: toUrlPath(file), html: readFileSync(file, 'utf8') }));
}

export function builtFiles(): Set<string> {
  return new Set(walk(DIST).map(toUrlPath));
}

const decode = (value: string) =>
  value
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

export function all(html: string, pattern: RegExp): string[] {
  return [...html.matchAll(pattern)].map((match) => decode(match[1] ?? ''));
}

export const titleOf = (html: string) => all(html, /<title>([\s\S]*?)<\/title>/g);
export const metaName = (html: string, name: string) =>
  all(html, new RegExp(`<meta name="${name}" content="([^"]*)"`, 'g'));
export const metaProperty = (html: string, property: string) =>
  all(html, new RegExp(`<meta property="${property}" content="([^"]*)"`, 'g'));
export const canonicalOf = (html: string) => all(html, /<link rel="canonical" href="([^"]*)"/g);
export const h1Count = (html: string) => (html.match(/<h1[\s>]/g) ?? []).length;
export const isNoindex = (html: string) => metaName(html, 'robots').some((value) => value.includes('noindex'));

export type SchemaNode = Record<string, any>;

/** Every node of every JSON-LD @graph on the page. Throws if a block is not valid JSON. */
export function schemaNodes(html: string): SchemaNode[] {
  return all(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g).flatMap((raw) => {
    const data = JSON.parse(raw
      .replace(/&quot;/g, '"')) as SchemaNode;
    return (data['@graph'] as SchemaNode[] | undefined) ?? [data];
  });
}

export const typesOf = (html: string) => schemaNodes(html).map((node) => node['@type'] as string);

/** Root-relative link targets of <a href>, without the #fragment. */
export function internalLinks(html: string): string[] {
  return all(html, /<a\b[^>]*\shref="([^"]*)"/g)
    .filter((href) => href.startsWith('/') && !href.startsWith('//'))
    .map((href) => href.split('#')[0] as string)
    .filter(Boolean);
}

export function sitemapUrls(): string[] {
  const index = readDist('sitemap-index.xml');
  return all(index, /<loc>([^<]+)<\/loc>/g).flatMap((sitemapUrl) => {
    const file = new URL(sitemapUrl).pathname.replace(/^\//, '');
    return all(readDist(file), /<loc>([^<]+)<\/loc>/g);
  });
}

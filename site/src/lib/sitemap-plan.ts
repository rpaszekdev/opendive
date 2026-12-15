import type { ScannedPage } from './content-scan';

export interface SitemapPlan {
  /** Full URLs that must stay out of the sitemap. */
  readonly excluded: ReadonlySet<string>;
  /** Full URL → YYYY-MM-DD for pages with a known `updated` date. */
  readonly lastmod: ReadonlyMap<string, string>;
}

const latest = (dates: readonly string[]) => [...dates].sort().at(-1);

/**
 * Decide what the sitemap leaves out and which lastmod dates it carries:
 * - a draft page is excluded
 * - a hub with no published page is excluded (it is noindex until it has one)
 * - a published page carries its own `updated`, a hub the newest one below it
 */
export function buildSitemapPlan(
  pages: readonly ScannedPage[],
  clusters: readonly string[],
  siteUrl: string,
): SitemapPlan {
  const origin = siteUrl.replace(/\/+$/, '');
  const pageUrl = (page: ScannedPage) => `${origin}/${page.cluster}/${page.slug}/`;
  const hubUrl = (cluster: string) => `${origin}/${cluster}/`;
  const publishedIn = (cluster: string) =>
    pages.filter((page) => page.cluster === cluster && !page.draft);

  const draftUrls = pages.filter((page) => page.draft).map(pageUrl);
  const emptyHubUrls = clusters.filter((cluster) => publishedIn(cluster).length === 0).map(hubUrl);

  const pageDates = pages
    .filter((page) => !page.draft && page.updated !== null)
    .map((page) => [pageUrl(page), page.updated as string] as const);
  const hubDates = clusters.flatMap((cluster) => {
    const newest = latest(publishedIn(cluster).flatMap((page) => (page.updated ? [page.updated] : [])));
    return newest ? [[hubUrl(cluster), newest] as const] : [];
  });

  return {
    excluded: new Set([...draftUrls, ...emptyHubUrls]),
    lastmod: new Map([...pageDates, ...hubDates]),
  };
}

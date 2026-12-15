/**
 * Read access to the content collections. Everything a page or a text
 * endpoint needs to know about content pages goes through here.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { CLUSTER_IDS, getCluster, type ClusterId } from '../data/clusters';
import { SLUG_PATTERN } from './page-schema';
import type { LinkTarget } from './related';
import { answerIssue } from './text';
import { pagePath, pageRef } from './urls';

export type PageEntry = CollectionEntry<ClusterId>;

export interface SitePage {
  readonly cluster: ClusterId;
  readonly slug: string;
  /** "cluster/slug", the form used in `related`. */
  readonly ref: string;
  readonly path: string;
  readonly draft: boolean;
  /** False for a draft, unless drafts are being shown (dev, or SHOW_DRAFTS=true). */
  readonly listed: boolean;
  readonly entry: PageEntry;
}

/**
 * Drafts are hidden from hub lists, related links and llms.txt in a normal
 * build. `astro dev` shows them, and so does a build run with SHOW_DRAFTS=true.
 * They stay noindex and out of the sitemap either way.
 */
export const SHOW_DRAFTS = import.meta.env.DEV || process.env.SHOW_DRAFTS === 'true';

const warned = new Set<string>();

function warnOnce(message: string): void {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(`[content] ${message}`);
}

function assertSlug(cluster: ClusterId, slug: string): void {
  if (!SLUG_PATTERN.test(slug)) {
    throw new Error(
      `Invalid file name "src/content/${cluster}/${slug}.md". ` +
        'Use lowercase letters, digits and single hyphens, for example "openai-skydive.md".',
    );
  }
}

function toSitePage(cluster: ClusterId, entry: PageEntry): SitePage {
  assertSlug(cluster, entry.id);
  const draft = entry.data.draft === true;
  const issue = draft ? null : answerIssue(entry.body ?? '');
  if (issue) {
    warnOnce(`${pageRef(cluster, entry.id)}: ${issue}.`);
  }
  return {
    cluster,
    slug: entry.id,
    ref: pageRef(cluster, entry.id),
    path: pagePath(cluster, entry.id),
    draft,
    listed: !draft || SHOW_DRAFTS,
    entry,
  };
}

const byNewestThenTitle = (a: SitePage, b: SitePage) =>
  b.entry.data.updated.getTime() - a.entry.data.updated.getTime() ||
  a.entry.data.title.localeCompare(b.entry.data.title);

/** Every page of one cluster, drafts included, newest first. */
export async function getClusterPages(cluster: ClusterId): Promise<SitePage[]> {
  const entries = await getCollection(cluster);
  return entries.map((entry) => toSitePage(cluster, entry)).sort(byNewestThenTitle);
}

/** Every page of every cluster, drafts included. */
export async function getAllPages(): Promise<SitePage[]> {
  const perCluster = await Promise.all(CLUSTER_IDS.map(getClusterPages));
  return perCluster.flat();
}

export const listedOnly = (pages: readonly SitePage[]) => pages.filter((page) => page.listed);
export const publishedOnly = (pages: readonly SitePage[]) => pages.filter((page) => !page.draft);

/** "cluster/slug" → what a link to that page needs. Used to resolve `related`. */
export function buildLinkIndex(pages: readonly SitePage[]): Map<string, LinkTarget> {
  return new Map(
    pages.map((page) => [
      page.ref,
      {
        ref: page.ref,
        path: page.path,
        title: page.entry.data.title,
        description: page.entry.data.description,
        clusterLabel: getCluster(page.cluster).label,
        listed: page.listed,
      },
    ]),
  );
}

/** Report `related` entries that point at no page. Called once per page build. */
export function warnMissingRelated(ref: string, missing: readonly string[]): void {
  missing.forEach((target) =>
    warnOnce(`${ref}: related "${target}" matches no page. Check the cluster and the file name.`),
  );
}

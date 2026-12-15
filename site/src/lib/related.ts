import { isClusterId, type ClusterId } from '../data/clusters';
import { SLUG_PATTERN } from './page-schema';

export interface PageRef {
  readonly cluster: ClusterId;
  readonly slug: string;
}

/** What a related link needs to render. `listed` is false for hidden drafts. */
export interface LinkTarget {
  readonly ref: string;
  readonly path: string;
  readonly title: string;
  readonly description: string;
  readonly clusterLabel: string;
  readonly listed: boolean;
}

export interface ResolvedRelated {
  /** Targets that exist and may be linked. */
  readonly links: readonly LinkTarget[];
  /** Targets that exist but are drafts, so they are not linked. */
  readonly hidden: readonly string[];
  /** References that match no page at all. Usually a typo. */
  readonly missing: readonly string[];
}

export function parseRef(ref: string): PageRef | null {
  const [cluster, slug, ...extra] = ref.split('/');
  if (!cluster || !slug || extra.length > 0) return null;
  if (!isClusterId(cluster) || !SLUG_PATTERN.test(slug)) return null;
  return { cluster, slug };
}

/**
 * Turn the `related` frontmatter list into links.
 * Duplicates and a page's reference to itself are dropped.
 */
export function resolveRelated(
  refs: readonly string[] | undefined,
  index: ReadonlyMap<string, LinkTarget>,
  selfRef: string,
): ResolvedRelated {
  const unique = [...new Set(refs ?? [])].filter((ref) => ref !== selfRef);
  const found = unique.flatMap((ref) => {
    const target = index.get(ref);
    return target ? [target] : [];
  });
  return {
    links: found.filter((target) => target.listed),
    hidden: found.filter((target) => !target.listed).map((target) => target.ref),
    missing: unique.filter((ref) => !index.has(ref)),
  };
}

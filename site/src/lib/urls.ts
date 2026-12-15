import { REPO_BRANCH, REPO_URL, SITE_URL } from '../config';
import type { ClusterId } from '../data/clusters';

export function hubPath(cluster: ClusterId): string {
  return `/${cluster}/`;
}

export function pagePath(cluster: ClusterId, slug: string): string {
  return `/${cluster}/${slug}/`;
}

/** "cluster/slug": the form used by the `related` frontmatter field. */
export function pageRef(cluster: ClusterId, slug: string): string {
  return `${cluster}/${slug}`;
}

/** Turn a root-relative path into a full URL on the canonical origin. */
export function absoluteUrl(path: string, origin: string = SITE_URL): string {
  if (!path.startsWith('/')) {
    throw new Error(`absoluteUrl needs a path that starts with "/", got "${path}".`);
  }
  return `${origin.replace(/\/+$/, '')}${path}`;
}

/** Link to a file in the repository: REPO_URL + /blob/main/ + path. */
export function repoBlobUrl(repoPath: string): string {
  return `${REPO_URL}/blob/${REPO_BRANCH}/${repoPath}`;
}

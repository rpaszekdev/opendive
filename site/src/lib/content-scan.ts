/**
 * A file-system look at src/content/, used only by astro.config.ts.
 * The sitemap integration runs outside the content layer, so it cannot ask
 * the collections which pages are drafts. This reads the two frontmatter
 * values it needs (draft, updated) straight from the files.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface ScannedPage {
  readonly cluster: string;
  readonly slug: string;
  readonly draft: boolean;
  /** YYYY-MM-DD, or null when the file has no readable `updated`. */
  readonly updated: string | null;
}

export interface FrontmatterFlags {
  readonly draft: boolean;
  readonly updated: string | null;
}

const FRONTMATTER = /^﻿?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const DRAFT_TRUE = /^draft:[ \t]*true[ \t]*(?:#.*)?$/m;
const UPDATED = /^updated:[ \t]*["']?(\d{4}-\d{2}-\d{2})/m;
const CONTENT_EXTENSION = '.md';
const IGNORED_PREFIX = '_';

export function parseFrontmatterFlags(source: string): FrontmatterFlags {
  const block = FRONTMATTER.exec(source)?.[1] ?? '';
  return {
    draft: DRAFT_TRUE.test(block),
    updated: UPDATED.exec(block)?.[1] ?? null,
  };
}

export function scanContent(contentDir: string, clusters: readonly string[]): ScannedPage[] {
  return clusters.flatMap((cluster) => {
    const dir = join(contentDir, cluster);
    if (!existsSync(dir)) return [];
    return readdirSync(dir, { withFileTypes: true })
      .filter(
        (file) =>
          file.isFile() &&
          file.name.endsWith(CONTENT_EXTENSION) &&
          !file.name.startsWith(IGNORED_PREFIX),
      )
      .map((file) => ({
        cluster,
        slug: file.name.slice(0, -CONTENT_EXTENSION.length),
        ...parseFrontmatterFlags(readFileSync(join(dir, file.name), 'utf8')),
      }));
  });
}

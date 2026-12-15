/**
 * Content collections: one folder per cluster in src/content/.
 *
 *   src/content/<cluster>/<slug>.md  →  /<cluster>/<slug>/
 *   hub page                         →  /<cluster>/
 *
 * Rules for writers
 * - File name = URL slug: lowercase letters, digits and hyphens (openai-skydive.md).
 * - A file whose name starts with "_" is ignored (handy for notes and templates).
 * - Frontmatter follows `pageSchema` in src/lib/page-schema.ts. Unknown keys fail the build.
 * - The body is Markdown. Its first paragraph is a direct answer of 40 to 60 words.
 *   Start sections at "##": the page title is the only h1.
 * - `draft: true` keeps the page out of the sitemap, llms.txt, hub lists and related
 *   links, and marks it noindex. The page is still built at its URL for review.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import type { ClusterId } from './data/clusters';
import { pageSchema } from './lib/page-schema';

const PAGE_FILES = ['*.md', '!_*.md'];

const cluster = (id: ClusterId) =>
  defineCollection({
    loader: glob({ base: `./src/content/${id}`, pattern: PAGE_FILES }),
    schema: pageSchema,
  });

export const collections = {
  compare: cluster('compare'),
  alternatives: cluster('alternatives'),
  'use-cases': cluster('use-cases'),
  guides: cluster('guides'),
  models: cluster('models'),
  for: cluster('for'),
};

/**
 * Frontmatter contract for every content page (all six clusters share it).
 *
 * The object is strict: an unknown or misspelled key fails the build with a
 * message that names the file and the key, so typos never ship silently.
 */
import { z } from 'astro/zod';
import { CLUSTER_IDS } from '../data/clusters';

export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 155;

/** File name without ".md": lowercase letters, digits and single hyphens. */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** "cluster/slug", for example "compare/openai-skydive". */
export const RELATED_PATTERN = new RegExp(
  `^(?:${CLUSTER_IDS.join('|')})/[a-z0-9]+(?:-[a-z0-9]+)*$`,
);

/** A path inside the repository: no leading slash, no "..", no spaces. */
export const REPO_PATH_PATTERN = /^(?!\/)(?!.*\.\.)(?!.*\/\/)[A-Za-z0-9._/-]+$/;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const text = (field: string) => z.string().trim().min(1, `${field} must not be empty`);

const updated = z
  .union([z.date(), z.string().regex(DATE_PATTERN, 'updated must be written as YYYY-MM-DD')])
  .transform((value) => (value instanceof Date ? value : new Date(`${value}T00:00:00.000Z`)))
  .refine((date) => !Number.isNaN(date.getTime()), 'updated is not a real date');

const faqItem = z.strictObject({
  q: text('faq.q'),
  a: text('faq.a'),
});

const tableRow = z.strictObject({
  feature: text('table.rows.feature'),
  opendive: text('table.rows.opendive'),
  them: text('table.rows.them'),
});

const source = z.strictObject({
  label: text('sources.label'),
  url: z.url({ protocol: /^https?$/, error: 'sources.url must be a full http(s) URL' }),
});

export const pageSchema = z.strictObject({
  title: text('title').max(TITLE_MAX, `title must be ${TITLE_MAX} characters or fewer`),
  description: text('description').max(
    DESCRIPTION_MAX,
    `description must be ${DESCRIPTION_MAX} characters or fewer`,
  ),
  query: text('query'),
  updated,
  faq: z.array(faqItem).min(1).optional(),
  table: z
    .strictObject({
      them: text('table.them'),
      rows: z.array(tableRow).min(1),
    })
    .optional(),
  sources: z.array(source).min(1).optional(),
  related: z
    .array(
      z
        .string()
        .regex(RELATED_PATTERN, 'related entries look like "compare/openai-skydive" (cluster/slug)'),
    )
    .min(1)
    .optional(),
  repo: z
    .string()
    .regex(
      REPO_PATH_PATTERN,
      'repo is a path inside the repository, for example "guides/use-cases/figma.md"',
    )
    .optional(),
  draft: z.boolean().optional(),
});

export type PageData = z.infer<typeof pageSchema>;
export type FaqItem = z.infer<typeof faqItem>;
export type CompareTableData = NonNullable<PageData['table']>;
export type SourceLink = z.infer<typeof source>;

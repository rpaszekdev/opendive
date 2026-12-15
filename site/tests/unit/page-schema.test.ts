import { describe, expect, it } from 'vitest';
import {
  DESCRIPTION_MAX,
  REPO_PATH_PATTERN,
  RELATED_PATTERN,
  SLUG_PATTERN,
  TITLE_MAX,
  pageSchema,
} from '../../src/lib/page-schema';

const minimal = {
  title: 'OpenDive vs OpenAI Skydive',
  description: 'A short description.',
  query: 'opendive vs openai skydive',
  updated: '2026-12-15',
};

const full = {
  ...minimal,
  faq: [{ q: 'Is it free?', a: 'Yes.' }],
  table: { them: 'OpenAI Skydive', rows: [{ feature: 'Price', opendive: 'Free', them: 'Paid' }] },
  sources: [{ label: 'README', url: 'https://github.com/rpaszekdev/opendive#readme' }],
  related: ['compare/openai-skydive', 'use-cases/figma'],
  repo: 'guides/use-cases/figma.md',
  draft: true,
};

const issuesOf = (input: unknown) => {
  const result = pageSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
};

describe('pageSchema', () => {
  it('accepts the four required fields on their own', () => {
    expect(pageSchema.safeParse(minimal).success).toBe(true);
  });

  it('accepts every optional field', () => {
    const parsed = pageSchema.parse(full);
    expect(parsed.draft).toBe(true);
    expect(parsed.table?.rows).toHaveLength(1);
  });

  it('turns a YYYY-MM-DD string into a UTC date', () => {
    const parsed = pageSchema.parse(minimal);
    expect(parsed.updated.toISOString()).toBe('2026-12-15T00:00:00.000Z');
  });

  it('keeps a Date that the YAML parser already made', () => {
    const date = new Date('2026-12-15T00:00:00.000Z');
    expect(pageSchema.parse({ ...minimal, updated: date }).updated).toEqual(date);
  });

  it.each(['15-12-2026', '2026/12/15', 'December 15, 2026', '2026-13-45'])(
    'rejects the date %s',
    (updated) => {
      expect(pageSchema.safeParse({ ...minimal, updated }).success).toBe(false);
    },
  );

  it('rejects a title longer than the limit and says so', () => {
    const issues = issuesOf({ ...minimal, title: 'x'.repeat(TITLE_MAX + 1) });
    expect(issues).toContain(`title must be ${TITLE_MAX} characters or fewer`);
  });

  it('accepts a title exactly at the limit', () => {
    expect(pageSchema.safeParse({ ...minimal, title: 'x'.repeat(TITLE_MAX) }).success).toBe(true);
  });

  it('rejects a description longer than the limit', () => {
    const issues = issuesOf({ ...minimal, description: 'x'.repeat(DESCRIPTION_MAX + 1) });
    expect(issues).toContain(`description must be ${DESCRIPTION_MAX} characters or fewer`);
  });

  it.each(['title', 'description', 'query', 'updated'])('requires %s', (field) => {
    const { [field as keyof typeof minimal]: _removed, ...rest } = minimal;
    expect(pageSchema.safeParse(rest).success).toBe(false);
  });

  it('rejects an empty title', () => {
    expect(pageSchema.safeParse({ ...minimal, title: '   ' }).success).toBe(false);
  });

  it('rejects unknown keys, so typos fail the build', () => {
    expect(pageSchema.safeParse({ ...minimal, desciption: 'typo' }).success).toBe(false);
    expect(pageSchema.safeParse({ ...minimal, faq: [{ q: 'Q', a: 'A', extra: 1 }] }).success).toBe(false);
  });

  it('rejects a related entry that is not cluster/slug', () => {
    expect(pageSchema.safeParse({ ...minimal, related: ['openai-skydive'] }).success).toBe(false);
    expect(pageSchema.safeParse({ ...minimal, related: ['blog/openai-skydive'] }).success).toBe(false);
    expect(pageSchema.safeParse({ ...minimal, related: ['/compare/openai-skydive/'] }).success).toBe(false);
  });

  it('rejects a source that is not an http(s) URL', () => {
    const withUrl = (url: string) => ({ ...minimal, sources: [{ label: 'x', url }] });
    expect(pageSchema.safeParse(withUrl('javascript:alert(1)')).success).toBe(false);
    expect(pageSchema.safeParse(withUrl('not a url')).success).toBe(false);
    expect(pageSchema.safeParse(withUrl('http://example.com/page')).success).toBe(true);
  });

  it('rejects a repo path that leaves the repository', () => {
    expect(pageSchema.safeParse({ ...minimal, repo: '../secrets.md' }).success).toBe(false);
    expect(pageSchema.safeParse({ ...minimal, repo: '/guides/figma.md' }).success).toBe(false);
    expect(pageSchema.safeParse({ ...minimal, repo: 'guides/use cases/figma.md' }).success).toBe(false);
  });

  it('rejects an empty faq, table or sources list', () => {
    expect(pageSchema.safeParse({ ...minimal, faq: [] }).success).toBe(false);
    expect(pageSchema.safeParse({ ...minimal, sources: [] }).success).toBe(false);
    expect(pageSchema.safeParse({ ...minimal, table: { them: 'X', rows: [] } }).success).toBe(false);
  });

  it('rejects draft values that are not booleans', () => {
    expect(pageSchema.safeParse({ ...minimal, draft: 'yes' }).success).toBe(false);
  });
});

describe('patterns', () => {
  it('SLUG_PATTERN allows kebab-case only', () => {
    expect(SLUG_PATTERN.test('openai-skydive')).toBe(true);
    expect(SLUG_PATTERN.test('gpt-6')).toBe(true);
    expect(SLUG_PATTERN.test('OpenAI-Skydive')).toBe(false);
    expect(SLUG_PATTERN.test('openai_skydive')).toBe(false);
    expect(SLUG_PATTERN.test('openai--skydive')).toBe(false);
    expect(SLUG_PATTERN.test('-openai')).toBe(false);
  });

  it('RELATED_PATTERN knows all six clusters', () => {
    for (const cluster of ['compare', 'alternatives', 'use-cases', 'guides', 'models', 'for']) {
      expect(RELATED_PATTERN.test(`${cluster}/some-page`)).toBe(true);
    }
  });

  it('REPO_PATH_PATTERN accepts ordinary repository paths', () => {
    expect(REPO_PATH_PATTERN.test('README.md')).toBe(true);
    expect(REPO_PATH_PATTERN.test('guides/use-cases/figma.md')).toBe(true);
    expect(REPO_PATH_PATTERN.test('guides//figma.md')).toBe(false);
  });
});

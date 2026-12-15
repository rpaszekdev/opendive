import { describe, expect, it } from 'vitest';
import { REPO_URL, SITE_URL } from '../../src/config';
import { humanDate, isoDate } from '../../src/lib/dates';
import { absoluteUrl, hubPath, pagePath, pageRef, repoBlobUrl } from '../../src/lib/urls';

describe('urls', () => {
  it('builds hub and page paths with trailing slashes', () => {
    expect(hubPath('use-cases')).toBe('/use-cases/');
    expect(pagePath('compare', 'openai-skydive')).toBe('/compare/openai-skydive/');
  });

  it('builds the reference used by `related`', () => {
    expect(pageRef('for', 'developers')).toBe('for/developers');
  });

  it('puts paths on the canonical origin', () => {
    expect(absoluteUrl('/')).toBe(`${SITE_URL}/`);
    expect(absoluteUrl('/compare/')).toBe('https://opendive.sh/compare/');
  });

  it('accepts another origin and ignores its trailing slash', () => {
    expect(absoluteUrl('/a/', 'https://example.com/')).toBe('https://example.com/a/');
  });

  it('refuses a path without a leading slash', () => {
    expect(() => absoluteUrl('compare/')).toThrow(/starts with "\/"/);
  });

  it('links a recipe as REPO_URL + /blob/main/ + path', () => {
    expect(repoBlobUrl('guides/use-cases/figma.md')).toBe(
      `${REPO_URL}/blob/main/guides/use-cases/figma.md`,
    );
  });
});

describe('dates', () => {
  const date = new Date('2026-12-15T00:00:00.000Z');

  it('formats for machines', () => {
    expect(isoDate(date)).toBe('2026-12-15');
  });

  it('formats for people, in UTC', () => {
    expect(humanDate(date)).toBe('December 15, 2026');
    expect(humanDate(new Date('2026-01-01T23:59:59.000Z'))).toBe('January 1, 2026');
  });
});

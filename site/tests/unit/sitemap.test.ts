import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { parseFrontmatterFlags, scanContent, type ScannedPage } from '../../src/lib/content-scan';
import { buildSitemapPlan } from '../../src/lib/sitemap-plan';

describe('parseFrontmatterFlags', () => {
  it('reads draft and updated', () => {
    expect(parseFrontmatterFlags('---\ntitle: x\nupdated: 2026-12-15\ndraft: true\n---\nBody')).toEqual({
      draft: true,
      updated: '2026-12-15',
    });
  });

  it('treats a missing or false draft as published', () => {
    expect(parseFrontmatterFlags('---\nupdated: 2026-01-02\n---\n').draft).toBe(false);
    expect(parseFrontmatterFlags('---\ndraft: false\n---\n').draft).toBe(false);
  });

  it('accepts quotes, comments and Windows line endings', () => {
    expect(parseFrontmatterFlags('---\r\nupdated: "2026-03-04"\r\ndraft: true # wip\r\n---\r\nBody')).toEqual({
      draft: true,
      updated: '2026-03-04',
    });
  });

  it('ignores "draft: true" written in the body', () => {
    expect(parseFrontmatterFlags('---\ntitle: x\n---\n\ndraft: true\n').draft).toBe(false);
  });

  it('ignores a nested key that happens to be called draft', () => {
    expect(parseFrontmatterFlags('---\ntable:\n  draft: true\n---\n').draft).toBe(false);
  });

  it('returns defaults when there is no frontmatter', () => {
    expect(parseFrontmatterFlags('Just text')).toEqual({ draft: false, updated: null });
  });
});

describe('scanContent', () => {
  let dir: string;

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'opendive-scan-'));
    mkdirSync(join(dir, 'compare'));
    mkdirSync(join(dir, 'guides'));
    mkdirSync(join(dir, 'compare', 'nested'));
    writeFileSync(join(dir, 'compare', 'a.md'), '---\nupdated: 2026-12-01\n---\nA');
    writeFileSync(join(dir, 'compare', 'b.md'), '---\nupdated: 2026-12-02\ndraft: true\n---\nB');
    writeFileSync(join(dir, 'compare', '_notes.md'), '---\ndraft: true\n---\nNotes');
    writeFileSync(join(dir, 'compare', 'image.png'), 'not markdown');
    writeFileSync(join(dir, 'compare', 'nested', 'deep.md'), '---\n---\nDeep');
  });

  afterAll(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('finds the Markdown files of each cluster', () => {
    const pages = scanContent(dir, ['compare', 'guides', 'missing']);
    expect(pages).toEqual([
      { cluster: 'compare', slug: 'a', draft: false, updated: '2026-12-01' },
      { cluster: 'compare', slug: 'b', draft: true, updated: '2026-12-02' },
    ]);
  });
});

describe('buildSitemapPlan', () => {
  const pages: ScannedPage[] = [
    { cluster: 'compare', slug: 'a', draft: false, updated: '2026-12-01' },
    { cluster: 'compare', slug: 'b', draft: false, updated: '2026-12-09' },
    { cluster: 'compare', slug: 'c', draft: true, updated: '2026-12-20' },
    { cluster: 'guides', slug: 'only-draft', draft: true, updated: '2026-12-03' },
    { cluster: 'models', slug: 'undated', draft: false, updated: null },
  ];
  const plan = buildSitemapPlan(pages, ['compare', 'guides', 'models', 'for'], 'https://opendive.sh/');

  it('excludes drafts', () => {
    expect(plan.excluded.has('https://opendive.sh/compare/c/')).toBe(true);
    expect(plan.excluded.has('https://opendive.sh/guides/only-draft/')).toBe(true);
    expect(plan.excluded.has('https://opendive.sh/compare/a/')).toBe(false);
  });

  it('excludes a hub until it has a published page', () => {
    expect(plan.excluded.has('https://opendive.sh/guides/')).toBe(true);
    expect(plan.excluded.has('https://opendive.sh/for/')).toBe(true);
    expect(plan.excluded.has('https://opendive.sh/compare/')).toBe(false);
    expect(plan.excluded.has('https://opendive.sh/models/')).toBe(false);
  });

  it('gives published pages their own date', () => {
    expect(plan.lastmod.get('https://opendive.sh/compare/a/')).toBe('2026-12-01');
    expect(plan.lastmod.has('https://opendive.sh/compare/c/')).toBe(false);
    expect(plan.lastmod.has('https://opendive.sh/models/undated/')).toBe(false);
  });

  it('gives a hub the newest published date below it, ignoring drafts', () => {
    expect(plan.lastmod.get('https://opendive.sh/compare/')).toBe('2026-12-09');
    expect(plan.lastmod.has('https://opendive.sh/models/')).toBe(false);
  });
});

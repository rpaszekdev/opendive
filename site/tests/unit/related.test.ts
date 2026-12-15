import { describe, expect, it } from 'vitest';
import { parseRef, resolveRelated, type LinkTarget } from '../../src/lib/related';

const target = (ref: string, listed = true): LinkTarget => ({
  ref,
  path: `/${ref}/`,
  title: `Title of ${ref}`,
  description: `About ${ref}`,
  clusterLabel: 'Compare',
  listed,
});

const index = new Map(
  [target('compare/a'), target('compare/b'), target('guides/hidden', false)].map((item) => [item.ref, item]),
);

describe('parseRef', () => {
  it('splits cluster and slug', () => {
    expect(parseRef('use-cases/figma')).toEqual({ cluster: 'use-cases', slug: 'figma' });
  });

  it.each(['figma', 'blog/figma', 'compare/Figma', 'compare/a/b', 'compare/', '/figma'])(
    'returns null for %j',
    (ref) => {
      expect(parseRef(ref)).toBeNull();
    },
  );
});

describe('resolveRelated', () => {
  it('returns links in the order they were written', () => {
    const { links } = resolveRelated(['compare/b', 'compare/a'], index, 'compare/self');
    expect(links.map((link) => link.ref)).toEqual(['compare/b', 'compare/a']);
  });

  it('drops duplicates and the page itself', () => {
    const { links } = resolveRelated(['compare/a', 'compare/a', 'compare/b'], index, 'compare/b');
    expect(links.map((link) => link.ref)).toEqual(['compare/a']);
  });

  it('separates hidden drafts from references that match nothing', () => {
    const result = resolveRelated(['guides/hidden', 'guides/typo', 'compare/a'], index, 'compare/self');
    expect(result.links.map((link) => link.ref)).toEqual(['compare/a']);
    expect(result.hidden).toEqual(['guides/hidden']);
    expect(result.missing).toEqual(['guides/typo']);
  });

  it('copes with a page that has no related list', () => {
    expect(resolveRelated(undefined, index, 'compare/a')).toEqual({ links: [], hidden: [], missing: [] });
  });
});

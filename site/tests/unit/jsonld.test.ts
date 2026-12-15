import { describe, expect, it } from 'vitest';
import { REPO_URL, SITE_URL } from '../../src/config';
import {
  ORGANIZATION_ID,
  WEBSITE_ID,
  articleSchema,
  breadcrumbSchema,
  buildGraph,
  collectionPageSchema,
  faqPageSchema,
  organizationSchema,
  softwareApplicationSchema,
  websiteSchema,
} from '../../src/lib/jsonld';

type Node = Record<string, any>;

describe('sitewide nodes', () => {
  it('describes the organization', () => {
    const node = organizationSchema() as Node;
    expect(node['@type']).toBe('Organization');
    expect(node['@id']).toBe(ORGANIZATION_ID);
    expect(node.url).toBe(`${SITE_URL}/`);
    expect(node.sameAs).toContain(REPO_URL);
    expect(node.logo.url).toMatch(/^https:\/\/opendive\.sh\//);
  });

  it('describes the website and points at its publisher', () => {
    const node = websiteSchema() as Node;
    expect(node['@type']).toBe('WebSite');
    expect(node['@id']).toBe(WEBSITE_ID);
    expect(node.publisher).toEqual({ '@id': ORGANIZATION_ID });
  });
});

describe('softwareApplicationSchema', () => {
  const node = softwareApplicationSchema() as Node;

  it('is a free macOS app', () => {
    expect(node['@type']).toBe('SoftwareApplication');
    expect(node.operatingSystem).toBe('macOS');
    expect(node.offers).toEqual({ '@type': 'Offer', price: 0, priceCurrency: 'USD' });
    expect(node.isAccessibleForFree).toBe(true);
  });

  it('links the license and the download page', () => {
    expect(node.license).toBe(`${REPO_URL}/blob/main/LICENSE`);
    expect(node.downloadUrl).toBe(`${SITE_URL}/download/`);
  });

  it('claims no ratings or reviews', () => {
    expect(node).not.toHaveProperty('aggregateRating');
    expect(node).not.toHaveProperty('review');
  });
});

describe('faqPageSchema', () => {
  it('maps questions to accepted answers', () => {
    const node = faqPageSchema([{ q: 'Is it free?', a: 'Yes.' }], '/compare/x/') as Node;
    expect(node['@type']).toBe('FAQPage');
    expect(node['@id']).toBe(`${SITE_URL}/compare/x/#faq`);
    expect(node.mainEntity).toEqual([
      { '@type': 'Question', name: 'Is it free?', acceptedAnswer: { '@type': 'Answer', text: 'Yes.' } },
    ]);
  });
});

describe('breadcrumbSchema', () => {
  it('numbers the crumbs from 1 with absolute URLs', () => {
    const node = breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Compare', path: '/compare/' },
    ]) as Node;
    expect(node.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Compare', item: `${SITE_URL}/compare/` },
    ]);
  });
});

describe('articleSchema', () => {
  const input = {
    title: 'A title',
    description: 'A description',
    path: '/guides/a/',
    updated: new Date('2026-12-15T00:00:00.000Z'),
  };

  it('carries headline, URL and the modified date', () => {
    const node = articleSchema(input) as Node;
    expect(node['@type']).toBe('Article');
    expect(node.headline).toBe('A title');
    expect(node.url).toBe(`${SITE_URL}/guides/a/`);
    expect(node.mainEntityOfPage).toBe(node.url);
    expect(node.dateModified).toBe('2026-12-15');
    expect(node.author).toEqual({ '@id': ORGANIZATION_ID });
    expect(node.publisher).toEqual({ '@id': ORGANIZATION_ID });
  });

  it('adds keywords only when there is a query', () => {
    expect(articleSchema(input)).not.toHaveProperty('keywords');
    expect((articleSchema({ ...input, query: 'how to a' }) as Node).keywords).toBe('how to a');
  });
});

describe('collectionPageSchema', () => {
  it('lists its pages in order', () => {
    const node = collectionPageSchema({
      title: 'Guides',
      description: 'All guides',
      path: '/guides/',
      items: [
        { title: 'One', path: '/guides/one/' },
        { title: 'Two', path: '/guides/two/' },
      ],
    }) as Node;
    expect(node['@type']).toBe('CollectionPage');
    expect(node.mainEntity.itemListElement.map((item: Node) => item.position)).toEqual([1, 2]);
    expect(node.mainEntity.itemListElement[1].url).toBe(`${SITE_URL}/guides/two/`);
  });
});

describe('buildGraph', () => {
  it('always starts with Organization and WebSite', () => {
    const graph = buildGraph() as Node;
    expect(graph['@context']).toBe('https://schema.org');
    expect(graph['@graph'].map((node: Node) => node['@type'])).toEqual(['Organization', 'WebSite']);
  });

  it('appends the page nodes', () => {
    const graph = buildGraph([softwareApplicationSchema()]) as Node;
    expect(graph['@graph'].map((node: Node) => node['@type'])).toEqual([
      'Organization',
      'WebSite',
      'SoftwareApplication',
    ]);
  });
});

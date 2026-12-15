/**
 * Schema.org JSON-LD builders. Pure functions: data in, plain objects out.
 * Every page gets one @graph that holds Organization + WebSite and whatever
 * the page adds (SoftwareApplication, Article, BreadcrumbList, FAQPage, ...).
 */
import {
  APP_NAME,
  DOWNLOAD_PATH,
  LICENSE_URL,
  LOCALE,
  MIN_MACOS,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_PATH,
  OG_IMAGE_WIDTH,
  REPO_URL,
  SITE_DESCRIPTION,
  SITE_URL,
  UPSTREAM,
} from '../config';
import { isoDate } from './dates';
import type { FaqItem } from './page-schema';
import { absoluteUrl } from './urls';

export type SchemaNode = Readonly<Record<string, unknown>>;

export interface Crumb {
  readonly name: string;
  readonly path: string;
}

export interface ArticleInput {
  readonly title: string;
  readonly description: string;
  readonly path: string;
  readonly updated: Date;
  readonly query?: string;
}

export interface CollectionInput {
  readonly title: string;
  readonly description: string;
  readonly path: string;
  readonly items: readonly { readonly title: string; readonly path: string }[];
}

const HOME_URL = `${SITE_URL}/`;
export const ORGANIZATION_ID = `${HOME_URL}#organization`;
export const WEBSITE_ID = `${HOME_URL}#website`;
export const SOFTWARE_ID = `${HOME_URL}#software`;

const LOGO_PATH = '/icon-512.png';
const LOGO_SIZE = 512;

export function organizationSchema(): SchemaNode {
  return {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: APP_NAME,
    url: HOME_URL,
    logo: {
      '@type': 'ImageObject',
      url: absoluteUrl(LOGO_PATH),
      width: LOGO_SIZE,
      height: LOGO_SIZE,
    },
    sameAs: [REPO_URL],
  };
}

export function websiteSchema(): SchemaNode {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: APP_NAME,
    url: HOME_URL,
    description: SITE_DESCRIPTION,
    inLanguage: LOCALE,
    publisher: { '@id': ORGANIZATION_ID },
  };
}

/** The app itself. Free, so the offer price is 0. No ratings: we have none. */
export function softwareApplicationSchema(): SchemaNode {
  return {
    '@type': 'SoftwareApplication',
    '@id': SOFTWARE_ID,
    name: APP_NAME,
    description: SITE_DESCRIPTION,
    url: HOME_URL,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'macOS',
    softwareRequirements: `${MIN_MACOS} or later`,
    offers: {
      '@type': 'Offer',
      price: 0,
      priceCurrency: 'USD',
    },
    isAccessibleForFree: true,
    license: LICENSE_URL,
    downloadUrl: absoluteUrl(DOWNLOAD_PATH),
    sameAs: [REPO_URL],
    isBasedOn: UPSTREAM.url,
    image: absoluteUrl(OG_IMAGE_PATH),
    publisher: { '@id': ORGANIZATION_ID },
  };
}

export function faqPageSchema(faq: readonly FaqItem[], path: string): SchemaNode {
  return {
    '@type': 'FAQPage',
    '@id': `${absoluteUrl(path)}#faq`,
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

export function breadcrumbSchema(crumbs: readonly Crumb[]): SchemaNode {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

export function articleSchema(input: ArticleInput): SchemaNode {
  const url = absoluteUrl(input.path);
  return {
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: input.title,
    description: input.description,
    url,
    mainEntityOfPage: url,
    dateModified: isoDate(input.updated),
    inLanguage: LOCALE,
    image: {
      '@type': 'ImageObject',
      url: absoluteUrl(OG_IMAGE_PATH),
      width: OG_IMAGE_WIDTH,
      height: OG_IMAGE_HEIGHT,
    },
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    isPartOf: { '@id': WEBSITE_ID },
    ...(input.query ? { keywords: input.query } : {}),
  };
}

export function collectionPageSchema(input: CollectionInput): SchemaNode {
  const url = absoluteUrl(input.path);
  return {
    '@type': 'CollectionPage',
    '@id': `${url}#collection`,
    name: input.title,
    description: input.description,
    url,
    inLanguage: LOCALE,
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: input.items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.title,
        url: absoluteUrl(item.path),
      })),
    },
  };
}

/** Wrap page nodes with the two sitewide ones. */
export function buildGraph(pageNodes: readonly SchemaNode[] = []): SchemaNode {
  return {
    '@context': 'https://schema.org',
    '@graph': [organizationSchema(), websiteSchema(), ...pageNodes],
  };
}

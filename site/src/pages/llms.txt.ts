/** /llms.txt : a plain-text map of the site for language models, built from the collections. */
import type { APIRoute } from 'astro';
import {
  APP_NAME,
  DOWNLOAD_PATH,
  LICENSE_NAME,
  MIN_MACOS,
  README_URL,
  REPO_URL,
  SHORTCUT,
  SHORTCUT_SPOKEN,
  SITE_DESCRIPTION,
  UPSTREAM,
} from '../config';
import { CLUSTERS } from '../data/clusters';
import { MODES, PRICE_LINE, PROVIDERS, STOP_LINE } from '../data/product';
import { getClusterPages, publishedOnly } from '../lib/content';
import { buildLlmsTxt, type LlmsSection } from '../lib/llms';
import { absoluteUrl } from '../lib/urls';

const FACTS: readonly string[] = [
  `Price: ${PRICE_LINE}`,
  `License: ${LICENSE_NAME}, open source. Built on ${UPSTREAM.name} (${UPSTREAM.license}).`,
  `Platform: ${MIN_MACOS} or later.`,
  `Shortcut: hold ${SHORTCUT} (${SHORTCUT_SPOKEN}) to talk, or type into the menu-bar popover. ${STOP_LINE}`,
  ...MODES.map((mode) => `${mode.name} mode: ${mode.summary}`),
  `Models: ${PROVIDERS.map((provider) => provider.name).join(', ')}.`,
];

const START_HERE: LlmsSection = {
  heading: 'Start here',
  links: [
    { title: APP_NAME, url: absoluteUrl('/'), description: 'What it is, a demo to try, how it works, how it compares with OpenAI Skydive, and the FAQ.' },
    {
      title: 'Download and install',
      url: absoluteUrl(DOWNLOAD_PATH),
      description: 'Requirements and the three install commands.',
    },
    { title: 'Source code', url: REPO_URL, description: 'The GitHub repository.' },
    { title: 'README', url: README_URL, description: 'Full reference: features, models, safety and privacy.' },
  ],
};

export const GET: APIRoute = async () => {
  const clusterSections = await Promise.all(
    CLUSTERS.map(async (cluster): Promise<LlmsSection> => {
      const pages = publishedOnly(await getClusterPages(cluster.id));
      return {
        heading: cluster.label,
        links: pages.map((page) => ({
          title: page.entry.data.title,
          url: absoluteUrl(page.path),
          description: page.entry.data.description,
        })),
      };
    }),
  );

  const body = buildLlmsTxt({
    name: APP_NAME,
    summary: SITE_DESCRIPTION,
    facts: FACTS,
    sections: [START_HERE, ...clusterSections],
  });

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

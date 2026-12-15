import { describe, expect, it } from 'vitest';
import {
  APP_NAME,
  REPO_URL,
  SHORTCUT,
  SITE_DESCRIPTION,
  SITE_URL,
} from '../../src/config';
import { CLUSTERS, CLUSTER_IDS, getCluster, isClusterId } from '../../src/data/clusters';
import { HOME_FAQ } from '../../src/data/faq';
import { MODES, PRICE_LINE, PROVIDERS } from '../../src/data/product';
import { DESCRIPTION_MAX, SLUG_PATTERN, TITLE_MAX } from '../../src/lib/page-schema';

describe('config', () => {
  it('holds the values the brief fixed', () => {
    expect(APP_NAME).toBe('OpenDive');
    expect(SITE_URL).toBe('https://opendive.sh');
    expect(REPO_URL).toBe('https://github.com/rpaszekdev/opendive');
    expect(SHORTCUT).toBe('⌃Space');
  });

  it('keeps the default description inside the meta limit', () => {
    expect(SITE_DESCRIPTION.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
  });
});

describe('clusters', () => {
  it('are the six the content system was specified with', () => {
    expect(CLUSTER_IDS).toEqual(['compare', 'alternatives', 'use-cases', 'guides', 'models', 'for']);
  });

  it('have URL-safe ids, and titles and descriptions inside the limits', () => {
    for (const cluster of CLUSTERS) {
      expect(cluster.id).toMatch(SLUG_PATTERN);
      expect(cluster.title.length).toBeLessThanOrEqual(TITLE_MAX);
      expect(cluster.description.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
    }
  });

  it('have unique titles and descriptions', () => {
    expect(new Set(CLUSTERS.map((cluster) => cluster.title)).size).toBe(CLUSTERS.length);
    expect(new Set(CLUSTERS.map((cluster) => cluster.description)).size).toBe(CLUSTERS.length);
  });

  it('can be looked up, and unknown ids are refused', () => {
    expect(getCluster('for').label).toBe('Who it’s for');
    expect(isClusterId('guides')).toBe(true);
    expect(isClusterId('blog')).toBe(false);
    expect(() => getCluster('blog' as never)).toThrow(/Unknown cluster "blog"/);
  });
});

describe('product facts', () => {
  it('lists the four modes from the README', () => {
    expect(MODES.map((mode) => mode.name)).toEqual(['Dry-run', 'Background', 'Drive', 'Guide']);
  });

  it('lists one provider per row of the README table', () => {
    expect(PROVIDERS).toHaveLength(9);
    expect(PROVIDERS.flatMap((provider) => provider.strings)).toHaveLength(12);
  });

  it('never claims a default model or a cost per task', () => {
    const everything = JSON.stringify({ PRICE_LINE, MODES, PROVIDERS, HOME_FAQ, SITE_DESCRIPTION });
    expect(everything).not.toMatch(/deepseek/i);
    expect(everything).not.toMatch(/cents/i);
  });

  it('uses the agreed price line', () => {
    expect(PRICE_LINE).toBe(
      'Free app. You pay only your model provider, or nothing with a local model (Ollama, LM Studio).',
    );
  });
});

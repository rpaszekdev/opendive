import { describe, expect, it } from 'vitest';
import { buildLlmsTxt } from '../../src/lib/llms';
import { AI_CRAWLERS, buildRobotsTxt } from '../../src/lib/robots';

describe('buildRobotsTxt', () => {
  const robots = buildRobotsTxt('https://opendive.sh');

  it('allows everything for everyone', () => {
    expect(robots.startsWith('User-agent: *\nAllow: /\n')).toBe(true);
    expect(robots).not.toMatch(/^Disallow:/m);
  });

  it.each(['GPTBot', 'ClaudeBot', 'PerplexityBot'])('names %s and allows it', (agent) => {
    expect(robots).toContain(`User-agent: ${agent}\nAllow: /`);
    expect(AI_CRAWLERS).toContain(agent);
  });

  it('points at the sitemap index on the canonical origin', () => {
    expect(robots.trimEnd().endsWith('Sitemap: https://opendive.sh/sitemap-index.xml')).toBe(true);
    expect(buildRobotsTxt('https://opendive.sh/')).toContain('Sitemap: https://opendive.sh/sitemap-index.xml');
  });

  it('takes a custom crawler list', () => {
    expect(buildRobotsTxt('https://a.b', ['OnlyBot'])).toBe(
      'User-agent: *\nAllow: /\n\nUser-agent: OnlyBot\nAllow: /\n\nSitemap: https://a.b/sitemap-index.xml\n',
    );
  });
});

describe('buildLlmsTxt', () => {
  const text = buildLlmsTxt({
    name: 'OpenDive',
    summary: 'A voice and\nscreen agent.',
    facts: ['Price: free.', 'Platform: macOS.'],
    sections: [
      {
        heading: 'Compare',
        links: [
          { title: 'A vs B', url: 'https://opendive.sh/compare/a/', description: 'How A and B differ.' },
          { title: 'No description', url: 'https://opendive.sh/compare/c/' },
        ],
      },
      { heading: 'Empty', links: [] },
    ],
  });

  it('opens with the name and a one-line summary', () => {
    expect(text.startsWith('# OpenDive\n\n> A voice and screen agent.\n\n')).toBe(true);
  });

  it('lists the facts', () => {
    expect(text).toContain('- Price: free.\n- Platform: macOS.');
  });

  it('writes one link per line, with the description when there is one', () => {
    expect(text).toContain('## Compare\n\n- [A vs B](https://opendive.sh/compare/a/): How A and B differ.');
    expect(text).toContain('- [No description](https://opendive.sh/compare/c/)\n');
  });

  it('leaves out sections that have no links', () => {
    expect(text).not.toContain('## Empty');
  });

  it('ends with exactly one newline', () => {
    expect(text.endsWith('\n')).toBe(true);
    expect(text.endsWith('\n\n')).toBe(false);
  });

  it('strips square brackets from titles so the link syntax survives', () => {
    const out = buildLlmsTxt({
      name: 'X',
      summary: 'Y',
      sections: [{ heading: 'S', links: [{ title: 'A [beta]', url: 'https://x.y/' }] }],
    });
    expect(out).toContain('- [A beta](https://x.y/)');
  });

  it('works without facts', () => {
    expect(buildLlmsTxt({ name: 'X', summary: 'Y', sections: [] })).toBe('# X\n\n> Y\n');
  });
});

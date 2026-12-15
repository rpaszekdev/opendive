/**
 * robots.txt: everything is allowed for everyone. AI crawlers are also named
 * one by one, so nobody has to guess whether "*" was meant to include them.
 */
export const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
] as const;

export const SITEMAP_INDEX_PATH = '/sitemap-index.xml';

export function buildRobotsTxt(
  siteUrl: string,
  crawlers: readonly string[] = AI_CRAWLERS,
): string {
  const origin = siteUrl.replace(/\/+$/, '');
  const groups = ['*', ...crawlers].map((agent) => `User-agent: ${agent}\nAllow: /`);
  return `${groups.join('\n\n')}\n\nSitemap: ${origin}${SITEMAP_INDEX_PATH}\n`;
}

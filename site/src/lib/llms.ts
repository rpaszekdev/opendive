/**
 * llms.txt builder (https://llmstxt.org/ shape): an H1, a blockquote summary,
 * a few plain facts, then one H2 per section with a list of links.
 */
export interface LlmsLink {
  readonly title: string;
  readonly url: string;
  readonly description?: string;
}

export interface LlmsSection {
  readonly heading: string;
  readonly links: readonly LlmsLink[];
}

export interface LlmsInput {
  readonly name: string;
  readonly summary: string;
  readonly facts?: readonly string[];
  readonly sections: readonly LlmsSection[];
}

const oneLine = (value: string) => value.replace(/\s+/g, ' ').trim();

function linkLine(link: LlmsLink): string {
  const title = oneLine(link.title).replace(/[[\]]/g, '');
  const description = link.description ? `: ${oneLine(link.description)}` : '';
  return `- [${title}](${link.url})${description}`;
}

export function buildLlmsTxt(input: LlmsInput): string {
  const facts = (input.facts ?? []).map((fact) => `- ${oneLine(fact)}`);
  const sections = input.sections
    .filter((section) => section.links.length > 0)
    .map((section) => [`## ${oneLine(section.heading)}`, '', ...section.links.map(linkLine)].join('\n'));
  const blocks = [
    `# ${oneLine(input.name)}`,
    `> ${oneLine(input.summary)}`,
    ...(facts.length > 0 ? [facts.join('\n')] : []),
    ...sections,
  ];
  return `${blocks.join('\n\n')}\n`;
}

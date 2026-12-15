/** The first paragraph of every page is a direct answer of this many words. */
export const ANSWER_MIN_WORDS = 40;
export const ANSWER_MAX_WORDS = 60;

const NOT_A_PARAGRAPH = /^(?:#{1,6}\s|[-*+]\s|\d+[.)]\s|>|```|~~~|\||<|!\[)/;

export function countWords(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean);
  return words.length;
}

/** Remove inline Markdown so only the words a reader sees are counted. */
export function stripInlineMarkdown(markdown: string): string {
  return markdown
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/(\*\*|__|\*|_|~~)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * The first block of a Markdown body, as plain text.
 * Returns null when the body is empty or opens with something other than a
 * paragraph (a heading, list, quote, table, code block, image or HTML).
 */
export function firstParagraph(markdown: string): string | null {
  const blocks = markdown
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
  const first = blocks[0];
  if (!first || NOT_A_PARAGRAPH.test(first)) {
    return null;
  }
  return stripInlineMarkdown(first);
}

/** A sentence describing what is wrong with the opening answer, or null when it is fine. */
export function answerIssue(markdown: string): string | null {
  const paragraph = firstParagraph(markdown);
  if (paragraph === null) {
    return 'the body must open with a paragraph that answers the query directly';
  }
  const words = countWords(paragraph);
  if (words < ANSWER_MIN_WORDS || words > ANSWER_MAX_WORDS) {
    return `the first paragraph has ${words} words; aim for ${ANSWER_MIN_WORDS} to ${ANSWER_MAX_WORDS}`;
  }
  return null;
}

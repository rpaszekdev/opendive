export interface SplitHtml {
  /** The first paragraph, tags included. Empty when the body does not start with one. */
  readonly lede: string;
  /** Everything after it. */
  readonly rest: string;
}

const PARAGRAPH_END = '</p>';

/**
 * Cut rendered Markdown after its first paragraph, so the article template can
 * place the comparison table between the direct answer and the rest.
 */
export function splitAfterFirstParagraph(html: string): SplitHtml {
  const trimmed = html.trimStart();
  if (!/^<p[\s>]/i.test(trimmed)) {
    return { lede: '', rest: html };
  }
  const end = trimmed.indexOf(PARAGRAPH_END);
  if (end === -1) {
    return { lede: '', rest: html };
  }
  const cut = end + PARAGRAPH_END.length;
  return { lede: trimmed.slice(0, cut), rest: trimmed.slice(cut) };
}

/**
 * JSON for a <script type="application/ld+json"> block. Escaping "<" keeps a
 * "</script>" inside any string from closing the block early.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

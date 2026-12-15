import { describe, expect, it } from 'vitest';
import { serializeJsonLd, splitAfterFirstParagraph } from '../../src/lib/html';
import {
  ANSWER_MAX_WORDS,
  ANSWER_MIN_WORDS,
  answerIssue,
  countWords,
  firstParagraph,
  stripInlineMarkdown,
} from '../../src/lib/text';

const words = (count: number) => Array.from({ length: count }, (_, i) => `word${i}`).join(' ');

describe('splitAfterFirstParagraph', () => {
  it('cuts after the first paragraph', () => {
    const { lede, rest } = splitAfterFirstParagraph('<p>Answer.</p>\n<h2 id="a">A</h2><p>More.</p>');
    expect(lede).toBe('<p>Answer.</p>');
    expect(rest).toBe('\n<h2 id="a">A</h2><p>More.</p>');
  });

  it('ignores leading whitespace and keeps attributes', () => {
    const { lede } = splitAfterFirstParagraph('\n  <p class="x">Answer.</p><p>Two.</p>');
    expect(lede).toBe('<p class="x">Answer.</p>');
  });

  it('returns everything as rest when the body opens with a heading', () => {
    const html = '<h2>Title</h2><p>Text.</p>';
    expect(splitAfterFirstParagraph(html)).toEqual({ lede: '', rest: html });
  });

  it('does not mistake <pre> for a paragraph', () => {
    const html = '<pre>code</pre><p>Text.</p>';
    expect(splitAfterFirstParagraph(html).lede).toBe('');
  });

  it('handles an empty body and an unclosed paragraph', () => {
    expect(splitAfterFirstParagraph('')).toEqual({ lede: '', rest: '' });
    expect(splitAfterFirstParagraph('<p>never closed')).toEqual({ lede: '', rest: '<p>never closed' });
  });

  it('handles a body that is only one paragraph', () => {
    expect(splitAfterFirstParagraph('<p>Only.</p>')).toEqual({ lede: '<p>Only.</p>', rest: '' });
  });
});

describe('serializeJsonLd', () => {
  it('escapes "<" so a string cannot close the script block', () => {
    const json = serializeJsonLd({ text: '</script><script>alert(1)</script>' });
    expect(json).not.toContain('</script>');
    expect(JSON.parse(json)).toEqual({ text: '</script><script>alert(1)</script>' });
  });
});

describe('countWords', () => {
  it('counts words separated by any whitespace', () => {
    expect(countWords('one two\nthree\t four')).toBe(4);
    expect(countWords('   ')).toBe(0);
  });
});

describe('stripInlineMarkdown', () => {
  it('keeps the visible words only', () => {
    expect(stripInlineMarkdown('Run `make app`, then **open** the [app](https://x.y/z).')).toBe(
      'Run make app, then open the app.',
    );
  });
});

describe('firstParagraph', () => {
  it('returns the first block as plain text', () => {
    expect(firstParagraph('First *one*.\n\n## Heading\n\nSecond.')).toBe('First one.');
  });

  it('joins a paragraph that is wrapped over several lines', () => {
    expect(firstParagraph('Line one\nline two.\n\nNext.')).toBe('Line one line two.');
  });

  it.each(['## Heading\n\nText.', '- item\n- item', '1. step', '> quote', '```\ncode\n```', '| a | b |', '<div>x</div>', '![alt](a.png)'])(
    'returns null when the body opens with %j',
    (markdown) => {
      expect(firstParagraph(markdown)).toBeNull();
    },
  );

  it('returns null for an empty body', () => {
    expect(firstParagraph('  \n\n ')).toBeNull();
  });
});

describe('answerIssue', () => {
  it('accepts the boundaries', () => {
    expect(answerIssue(words(ANSWER_MIN_WORDS))).toBeNull();
    expect(answerIssue(words(ANSWER_MAX_WORDS))).toBeNull();
  });

  it('reports an answer that is too short or too long, with the count', () => {
    expect(answerIssue(words(ANSWER_MIN_WORDS - 1))).toContain(`${ANSWER_MIN_WORDS - 1} words`);
    expect(answerIssue(words(ANSWER_MAX_WORDS + 1))).toContain(`${ANSWER_MAX_WORDS + 1} words`);
  });

  it('reports a body that does not open with a paragraph', () => {
    expect(answerIssue('## Heading first')).toContain('must open with a paragraph');
  });
});

import { describe, expect, it } from 'vitest';
import {
  checklistHtml,
  EXAMPLES,
  intent,
  nextTask,
  noteListHtml,
  notePdf,
  NOTES,
  pickTask,
  plainNote,
  toggleCheck,
  toggleMark,
  togglePin,
  wantsUncheck,
  type Note,
} from '../../src/lib/notes';

const launch = NOTES[0] as Note;
const allDone: Note = { ...launch, checks: [true, true, true, true] };

describe('intent', () => {
  it('understands the three example requests', () => {
    expect(intent(EXAMPLES.pdf)).toBe('pdf');
    expect(intent(EXAMPLES.check)).toBe('check');
    expect(intent(EXAMPLES.draw)).toBe('draw');
  });

  it('understands the phrasings the FAQ suggests', () => {
    expect(intent('Where’s the PDF option?')).toBe('pdf');
    expect(intent('Check the next task')).toBe('check');
    expect(intent('Circle a task')).toBe('draw');
    expect(intent('which is the next task?')).toBe('draw');
  });

  it('gives up on anything else', () => {
    expect(intent('hello')).toBeUndefined();
    expect(intent('')).toBeUndefined();
  });
});

describe('pickTask', () => {
  it('takes the next open task by default', () => {
    expect(pickTask(EXAMPLES.check, launch)).toBe(1);
    expect(nextTask(launch)).toBe(1);
  });

  it('finds a task by name, with or without its leading verb', () => {
    expect(pickTask('check off the release notes', launch)).toBe(2);
    expect(pickTask('circle Publish on GitHub', launch)).toBe(3);
    expect(pickTask('tick the demo', launch)).toBe(1);
  });

  it('understands first to last', () => {
    expect(pickTask('circle the third task', launch)).toBe(2);
    expect(pickTask('check the LAST one', launch)).toBe(3);
  });

  it('picks the last checked task for "uncheck"', () => {
    expect(wantsUncheck('Uncheck that')).toBe(true);
    expect(pickTask('uncheck that', { ...launch, checks: [true, true, false, false] })).toBe(1);
  });

  it('falls back to the next open task when there is nothing to uncheck', () => {
    expect(pickTask('undo', { ...launch, checks: [false, false, false, false] })).toBe(0);
  });

  it('returns null when everything is done and no task is named', () => {
    expect(pickTask(EXAMPLES.check, allDone)).toBeNull();
    expect(pickTask('check the first task', allDone)).toBe(0);
    expect(nextTask(allDone)).toBe(0);
  });
});

describe('note updates', () => {
  it('return a new note and leave the old one alone', () => {
    const checked = toggleCheck(launch, 1);
    expect(checked.checks).toEqual([true, true, false, false]);
    expect(launch.checks).toEqual([true, false, false, false]);
    expect(toggleCheck(checked, 1).checks).toEqual(launch.checks);
  });

  it('pin and unpin', () => {
    expect(togglePin(launch).pin).toBe(true);
    expect(togglePin(togglePin(launch)).pin).toBe(false);
  });

  it('highlight the next open task, then clear it', () => {
    const marked = toggleMark(launch);
    expect(marked.mark).toBe(1);
    expect(toggleMark(marked).mark).toBeUndefined();
  });
});

describe('plainNote', () => {
  it('lists the tasks with their boxes', () => {
    expect(plainNote(launch)).toBe(
      'Launch checklist\n\n[x] Polish the landing page\n[ ] Record a demo video\n[ ] Write the release notes\n[ ] Publish on GitHub',
    );
  });
});

describe('notePdf', () => {
  const pdf = notePdf(launch);

  it('is a PDF with the note text in it', () => {
    expect(pdf.startsWith('%PDF-1.4\n')).toBe(true);
    expect(pdf.endsWith('%%EOF')).toBe(true);
    expect(pdf).toContain('(Launch checklist) Tj');
    expect(pdf).toContain('([ ] Publish on GitHub) Tj');
  });

  it('has a cross-reference table whose offsets point at the objects', () => {
    const offsets = [...pdf.matchAll(/^(\d{10}) 00000 n $/gm)].map((match) => Number(match[1]));
    expect(offsets).toHaveLength(5);
    offsets.forEach((offset, index) => {
      expect(pdf.slice(offset).startsWith(`${index + 1} 0 obj\n`)).toBe(true);
    });
    const startxref = Number(/startxref\n(\d+)\n/.exec(pdf)?.[1]);
    expect(pdf.slice(startxref).startsWith('xref\n0 6\n')).toBe(true);
  });

  it('declares the real length of its content stream', () => {
    const [, length, stream] = /\/Length (\d+) >>\nstream\n([\s\S]*?)\nendstream/.exec(pdf) ?? [];
    expect(Number(length)).toBe(stream?.length);
  });

  it('escapes the characters PDF strings reserve', () => {
    const tricky = notePdf({ ...launch, title: 'Plan (v2) \\ draft' });
    expect(tricky).toContain('(Plan \\(v2\\) \\\\ draft) Tj');
  });
});

describe('markup', () => {
  it('lists every note, marks the current one and puts pinned notes first', () => {
    const html = noteListHtml(NOTES, 0);
    expect(html.match(/<button /g)).toHaveLength(3);
    expect(html).toContain('data-note="0" aria-pressed="true"');
    expect(html).toContain('data-note="1" aria-pressed="false"');
    const pinned = noteListHtml([launch, togglePin(NOTES[1] as Note), NOTES[2] as Note], 0);
    expect(pinned.indexOf('data-note="1"')).toBeLessThan(pinned.indexOf('data-note="0"'));
    expect(pinned).toContain('#i-Pin');
  });

  it('draws a tick only on finished tasks and marks the highlighted one', () => {
    const html = checklistHtml(toggleMark(launch));
    expect(html.match(/#i-Check/g)).toHaveLength(1);
    expect(html).toContain('data-task="0" aria-pressed="true" class=""');
    expect(html).toContain('data-task="1" aria-pressed="false" class="marked"');
  });

  it('escapes note text', () => {
    const html = checklistHtml({ ...launch, items: ['<b>x</b> & "y"'], checks: [false] });
    expect(html).toContain('&lt;b&gt;x&lt;/b&gt; &amp; &quot;y&quot;');
  });
});

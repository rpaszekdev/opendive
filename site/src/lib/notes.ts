/**
 * The sample Notes window of the landing-page demo: its data and every rule
 * that needs no DOM. The page script (src/scripts/home/demo.ts) and the Astro
 * component render from the same functions, so the first paint and later
 * redraws produce the same markup.
 */
import { iconHtml } from './icons';

export interface Note {
  readonly title: string;
  /** Shown above the note. */
  readonly date: string;
  /** Short form of the date for the sidebar. */
  readonly label: string;
  readonly items: readonly string[];
  readonly checks: readonly boolean[];
  readonly pin?: boolean;
  /** Index of the highlighted item, when the highlighter is on. */
  readonly mark?: number;
}

export const NOTES: readonly Note[] = [
  {
    title: 'Launch checklist',
    date: 'Today at 9:41 AM',
    label: '9:41 AM',
    items: ['Polish the landing page', 'Record a demo video', 'Write the release notes', 'Publish on GitHub'],
    checks: [true, false, false, false],
  },
  {
    title: 'Design ideas',
    date: 'Yesterday at 3:20 PM',
    label: 'Yesterday',
    items: ['Sketch a new pointer', 'Test the shoelace trail', 'Try warm yellow accents', 'Review the small icon'],
    checks: [true, true, false, false],
  },
  {
    title: 'Grocery list',
    date: 'Friday at 5:32 PM',
    label: 'Friday',
    items: ['Sourdough bread', 'Olive oil', 'Lemons', 'Fresh basil'],
    checks: [false, false, false, false],
  },
];

export type ExampleKey = 'pdf' | 'check' | 'draw';

/** The request each example chip types into the prompt bar. */
export const EXAMPLES: Readonly<Record<ExampleKey, string>> = {
  pdf: 'How do I export this as a PDF?',
  check: 'Check off the next task.',
  draw: 'Circle the next task.',
};

/** Which of the three demos a typed request means, if any. */
export function intent(request: string): ExampleKey | undefined {
  if (/pdf|export|download|save/i.test(request)) return 'pdf';
  if (/circle|draw|highlight|show|point|which|find|where|how (do|can|to)|next task\?$/i.test(request)) {
    return 'draw';
  }
  if (/check|done|finish|complete|mark|tick/i.test(request)) return 'check';
  return undefined;
}

export const wantsUncheck = (request: string): boolean => /uncheck|undo/i.test(request);

/** The first open task, or the first task when all are done. */
export function nextTask(note: Note): number {
  const index = note.checks.indexOf(false);
  return index === -1 ? 0 : index;
}

const ORDINALS: Readonly<Record<string, number>> = { first: 0, second: 1, third: 2, fourth: 3, last: 3 };
const ORDINAL = /first|second|third|fourth|last/i;
/** "Write the release notes" is also found by "release notes", "Record a demo video" by "demo". */
const shortName = (item: string) =>
  item
    .toLowerCase()
    .replace(/^(write the |polish the |record a |publish on )/, '')
    .replace(/ video$/, '');

/**
 * The task a "check" or "circle" request points at: one it names, the last
 * checked one for "uncheck", one picked by "first".."last", else the next
 * open one. Null when every task is done and the request names none.
 */
export function pickTask(request: string, note: Note): number | null {
  const text = request.toLowerCase();
  const named = note.items.findIndex((item) => text.includes(shortName(item)));
  if (named >= 0) return named;
  const undone = wantsUncheck(request) ? note.checks.lastIndexOf(true) : -1;
  if (undone >= 0) return undone;
  const ordinal = ORDINAL.exec(request);
  if (!ordinal && note.checks.every(Boolean)) return null;
  return ordinal ? (ORDINALS[ordinal[0].toLowerCase()] ?? 0) : nextTask(note);
}

export function toggleCheck(note: Note, index: number): Note {
  return { ...note, checks: note.checks.map((done, i) => (i === index ? !done : done)) };
}

export const togglePin = (note: Note): Note => ({ ...note, pin: !note.pin });

/** Highlight the next open task, or clear the highlight when one is set. */
export const toggleMark = (note: Note): Note => ({
  ...note,
  mark: note.mark === undefined ? nextTask(note) : undefined,
});

/** The note as plain text, for "Copy note" and "Save as text". */
export function plainNote(note: Note): string {
  return [note.title, '', ...note.items.map((item, i) => `${note.checks[i] ? '[x] ' : '[ ] '}${item}`)].join(
    '\n',
  );
}

const pdfText = (line: string) => line.replace(/[\\()]/g, '\\$&');

/**
 * A one-page PDF of the note, built by hand (no library). The sample text is
 * ASCII, so byte offsets equal string offsets.
 */
export function notePdf(note: Note): string {
  const [title = '', ...rest] = plainNote(note).split('\n');
  const content = `BT /F1 23 Tf 55 720 Td (${pdfText(title)}) Tj /F1 14 Tf 27 TL ${rest
    .map((line) => `T* (${pdfText(line)}) Tj`)
    .join(' ')} ET`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ];
  const header = '%PDF-1.4\n';
  const bodies = objects.map((object, i) => `${i + 1} 0 obj\n${object}\nendobj\n`);
  const offsets = bodies.map((_, i) => header.length + bodies.slice(0, i).join('').length);
  const body = header + bodies.join('');
  const xref = `xref\n0 6\n0000000000 65535 f \n${offsets
    .map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`)
    .join('')}`;
  return `${body}${xref}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${body.length}\n%%EOF`;
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Sidebar buttons, pinned notes first. `data-note` is the index in `notes`. */
export function noteListHtml(notes: readonly Note[], current: number): string {
  return notes
    .map((note, index) => ({ note, index }))
    .sort((a, b) => Number(Boolean(b.note.pin)) - Number(Boolean(a.note.pin)))
    .map(
      ({ note, index }) =>
        `<button type="button" data-note="${index}" aria-pressed="${index === current}">` +
        `<strong>${note.pin ? iconHtml('Pin') : ''}${escapeHtml(note.title)}</strong>` +
        `<small>${escapeHtml(note.label)} &nbsp;${escapeHtml(note.items[0] ?? '')}</small></button>`,
    )
    .join('');
}

/** The checklist buttons of one note. */
export function checklistHtml(note: Note): string {
  return note.items
    .map(
      (item, i) =>
        `<button type="button" data-task="${i}" aria-pressed="${Boolean(note.checks[i])}" class="${
          note.mark === i ? 'marked' : ''
        }"><span class="tick">${note.checks[i] ? iconHtml('Check') : ''}</span><span>${escapeHtml(
          item,
        )}</span></button>`,
    )
    .join('');
}

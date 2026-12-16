/**
 * The sample Notes window: three notes, a checklist, the toolbar, the
 * "More" and "Share" menus and the Export as PDF dialog. It is a working toy
 * with no network calls; "Save PDF" and "Save as text" write local files.
 */
import { iconHtml } from '../../lib/icons';
import {
  checklistHtml,
  NOTES,
  noteListHtml,
  notePdf,
  plainNote,
  toggleCheck,
  toggleMark,
  togglePin,
  type Note,
} from '../../lib/notes';
import { $, compact } from '../dom';

/** Show a short message in the bubble above the prompt bar. */
export type Say = (message: string, ms?: number) => void;

const BLOB_LIFETIME_MS = 4000;

/** Hand the browser a file made on this page. */
function download(name: string, data: string, type: string): void {
  const link = document.createElement('a');
  const url = URL.createObjectURL(new Blob([data], { type }));
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), BLOB_LIFETIME_MS);
}

export class NotesWindow {
  private notes: readonly Note[] = NOTES;
  private current = 0;
  private readonly say: Say;
  private readonly mac = $('.mac');
  private readonly aside = $('aside', this.mac);
  private readonly article = $('article', this.mac);
  private readonly noteList = $('#noteList');
  private readonly checklist = $('#checklist');
  private readonly options = $('#options');
  private readonly shareMenu = $('#share-menu');
  private readonly saveWindow = $('.save-window');
  private readonly more = $('#more');

  // The page arrives with the first note already drawn (NotesDemo.astro uses the
  // same functions as draw() below), so there is nothing to draw until a note changes.
  constructor(say: Say) {
    this.say = say;
  }

  get note(): Note {
    return this.notes[this.current] as Note;
  }

  get menuOpen(): boolean {
    return !this.options.hidden || !this.shareMenu.hidden;
  }

  /** The checklist button of one task. */
  task(index: number): HTMLElement {
    return $(`[data-task="${index}"]`, this.checklist);
  }

  toggleCheck(index: number): void {
    this.replace(toggleCheck(this.note, index));
    const done = Boolean(this.note.checks[index]);
    const button = this.task(index);
    button.setAttribute('aria-pressed', String(done));
    $('.tick', button).innerHTML = done ? iconHtml('Check') : '';
  }

  openOptions(): void {
    this.preview(this.options);
  }

  closeMenus(): void {
    this.options.hidden = this.shareMenu.hidden = this.saveWindow.hidden = true;
    this.more.setAttribute('aria-expanded', 'false');
  }

  /** Close the sidebar drawer (phones). */
  closeSide(): void {
    this.mac.classList.remove('show-side');
  }

  showTicks(): void {
    this.checklist.classList.remove('no-ticks');
  }

  /** After the window changed width: bring the sidebar back to its default. */
  resetLayout(): void {
    this.aside.hidden = false;
    this.closeSide();
  }

  /** A button inside the window was pressed. */
  press(button: HTMLButtonElement): void {
    if (button.id === 'share' || button.id === 'more') {
      this.preview(button.id === 'share' ? this.shareMenu : this.options);
      return;
    }
    this.closeMenus();
    if (button.dataset.note) {
      this.current = Number(button.dataset.note);
      this.draw();
      this.closeSide();
    } else if (button.dataset.task) {
      this.toggleCheck(Number(button.dataset.task));
    } else {
      this.act(button.id);
    }
  }

  private act(id: string): void {
    const { note } = this;
    switch (id) {
      case 'panel':
        if (compact.matches) this.mac.classList.toggle('show-side');
        else this.aside.hidden = !this.aside.hidden;
        break;
      case 'text-size':
        this.article.classList.toggle('large');
        break;
      case 'list-view':
        this.checklist.classList.toggle('no-ticks');
        break;
      case 'mark':
        this.replace(toggleMark(note));
        this.draw();
        break;
      case 'find-pdf':
        $('#file-name').textContent = `${note.title}.pdf`;
        this.saveWindow.hidden = false;
        $('#confirm-save').focus();
        break;
      case 'confirm-save':
        download(`${note.title}.pdf`, notePdf(note), 'application/pdf');
        break;
      case 'pin':
        this.replace(togglePin(note));
        this.draw();
        break;
      case 'copy-note':
      case 'copy':
        void this.copy();
        break;
      case 'save-text':
        download(`${note.title}.txt`, plainNote(note), 'text/plain');
        break;
    }
  }

  private async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(plainNote(this.note));
      this.say('Note copied.', 2100);
    } catch {
      this.say('Copy is unavailable here. Choose Share to save a text file.', 4000);
    }
  }

  private replace(next: Note): void {
    this.notes = this.notes.map((note, index) => (index === this.current ? next : note));
  }

  private preview(menu: HTMLElement): void {
    const show = menu.hidden;
    this.closeMenus();
    menu.hidden = !show;
    this.more.setAttribute('aria-expanded', String(!this.options.hidden));
  }

  private draw(): void {
    const { note } = this;
    this.noteList.innerHTML = noteListHtml(this.notes, this.current);
    $('#doc-title').textContent = note.title;
    $('#note-date').textContent = note.date;
    $('#pin span').textContent = note.pin ? 'Unpin note' : 'Pin note';
    this.checklist.innerHTML = checklistHtml(note);
  }
}

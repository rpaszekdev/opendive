/**
 * The guided demo in the Notes window: ask (type, pick a chip, or play the
 * sample voice request) and the hero cursor flies in, opens the menu, ticks a
 * task or circles the answer. Escape, or a click elsewhere, stops it.
 */
import { EXAMPLES, intent, pickTask, wantsUncheck, type ExampleKey } from '../../lib/notes';
import { fly, getBox, locate, type Valid } from '../cursor/anim';
import { TASK_SIZE, TASK_TRAIL } from '../cursor/cursor';
import { $, $$, motion, setIcon, wait } from '../dom';
import type { Hero } from './hero';
import { NotesWindow } from './notes-window';
import { circle, resetRing, ringStart } from '../cursor/sketch';

/** How long the answer stays on screen before the cursor flies home. */
const SETTLE_MS = 4800;
const STRIKE_MS = 225;
/** The mascot shrinks to the task size in place, then becomes the mini cursor. */
const SHRINK_MS = 145;
const HINT = 'Try “Export a PDF”, “Check a task” or “Circle a task”.';
/** Room to leave between the header and what the demo is about to point at. */
const HEADER_GAP = 16;

/** What a finished flight points at, and what to say about it. */
interface Shown {
  readonly target: HTMLElement;
  readonly text: string;
}

export class Demo {
  readonly notes: NotesWindow;
  private readonly hero: Hero;
  private readonly opening = $('.opening');
  private readonly demo = $('.demo');
  private readonly feedback = $('.feedback');
  private readonly command = $<HTMLFormElement>('#command');
  private readonly request = $<HTMLInputElement>('#request');
  private readonly go = $('#go');
  private readonly voice = $('#voice');
  private readonly label = $('.pointer-label');
  private readonly keys = $('.keys');
  private timer = 0;
  private feedbackTimer = 0;
  private hoverTimer = 0;
  private keyTimer = 0;
  private speaking = false;

  constructor(hero: Hero) {
    this.hero = hero;
    this.notes = new NotesWindow(this.say);
    this.listen();
    this.selectExample('pdf');
  }

  /** Stop the demo. `quick` snaps the cursor home; `keepMenu` leaves an open menu alone. */
  readonly end = (quick = false, keepMenu = false): void => {
    const valid = this.hero.begin();
    this.clearGuide();
    if (!keepMenu) this.notes.closeMenus();
    if (this.hero.mode === 'home' || quick) {
      this.hero.mode = 'home';
      this.hero.home();
      return;
    }
    this.hero.flyHome(valid);
  };

  /** Escape: leave the prompt, stop the demo, close the sidebar drawer. */
  escape(): void {
    this.blurPrompt();
    this.end();
    this.notes.closeSide();
  }

  /** ⌃Space: open the prompt bar, or put it away when it is open or busy. */
  shortcut(): void {
    const { mode } = this.hero;
    if (this.command.contains(document.activeElement) || mode === 'demo' || mode === 'settled') {
      this.minimizePrompt();
    } else {
      this.openPrompt();
    }
  }

  /** A press outside the demo ends it and closes its menus. */
  pressedOutside(target: Element): void {
    if (target.closest('.demo,.main-try,.dive-cursor')) return;
    const { mode } = this.hero;
    if (mode === 'settled' || mode === 'demo' || this.notes.menuOpen) this.end();
  }

  /** Anything above this line may sit under the header, which stays on screen as a bar or a small pill. */
  private get clearTop(): number {
    return $('.head-pill').getBoundingClientRect().bottom + HEADER_GAP;
  }

  private readonly say = (message: string, duration = 0): void => {
    clearTimeout(this.feedbackTimer);
    this.feedback.textContent = message;
    this.feedback.hidden = !message;
    if (duration) this.feedbackTimer = window.setTimeout(() => this.say(''), duration);
  };

  private busy(state: boolean): void {
    setIcon(this.go, state ? 'Square' : 'CornerDownLeft');
    this.go.title = state ? 'Stop demo' : 'Run request';
    this.go.setAttribute('aria-label', this.go.title);
    this.command.classList.toggle('busy', state);
  }

  private clearGuide(): void {
    clearTimeout(this.timer);
    resetRing(this.demo);
    this.label.hidden = true;
    this.busy(false);
    this.say('');
    this.voice.classList.remove('playing');
    if (this.speaking) {
      window.speechSynthesis?.cancel();
      this.speaking = false;
    }
  }

  private selectExample(key: ExampleKey | undefined): void {
    $$('.demo-choices button').forEach((chip) => {
      const chosen = chip.dataset.example === key;
      chip.classList.toggle('chosen', chosen);
      chip.setAttribute('aria-pressed', String(chosen));
    });
  }

  private ask(example?: ExampleKey, voice = false): void {
    if (example) this.request.value = EXAMPLES[example];
    const key = example ?? intent(this.request.value);
    this.end(true);
    this.notes.closeSide();
    this.selectExample(key);
    if (!key) {
      this.say(HINT, 5000);
      this.request.focus();
      return;
    }
    if (voice && 'speechSynthesis' in window) {
      const sample = new SpeechSynthesisUtterance(this.request.value);
      sample.lang = 'en-US';
      this.speaking = true;
      window.speechSynthesis.speak(sample);
    }
    void this.run(key, voice);
  }

  private async run(key: ExampleKey, voice: boolean): Promise<void> {
    const { hero, demo } = this;
    const { cursor } = hero;
    const valid = hero.begin();
    hero.mode = 'demo';
    this.busy(true);
    hero.hideCoil();
    cursor.setGrip(0);
    cursor.length = TASK_TRAIL;
    await fly(cursor, { x: cursor.x, y: cursor.y, s: TASK_SIZE }, SHRINK_MS, valid);
    if (!valid()) return;
    cursor.setTask(true);
    const view = demo.getBoundingClientRect();
    const scroll = view.y < this.clearTop || view.bottom > window.innerHeight - 20;
    if (scroll) demo.scrollIntoView({ block: 'center', behavior: motion.matches ? 'instant' : 'smooth' });
    if (voice) {
      this.say('Sample voice request…');
      this.voice.classList.add('playing');
    }
    await wait(voice ? 1870 : scroll && !motion.matches ? 460 : 80);
    if (!valid()) return;
    this.say('');
    this.voice.classList.remove('playing');
    const anchor = getBox(this.command, this.opening);
    if (cursor.actor.getBoundingClientRect().bottom < 0 || scroll) {
      cursor.place(anchor.x + anchor.w * 0.44, anchor.y + 8, TASK_SIZE, true);
    }
    const shown = key === 'pdf' ? await this.showPdf(valid) : await this.showTask(key, valid);
    if (!shown || !valid()) return;
    if (key !== 'check') await circle(demo, shown.target, valid, 990, cursor);
    if (!valid()) return;
    if (key === 'pdf') this.labelBeside(shown.target);
    this.say(shown.text, 4200);
    hero.mode = 'settled';
    this.busy(false);
    this.timer = window.setTimeout(() => this.end(false, key === 'pdf'), SETTLE_MS);
  }

  /** Open the More menu and fly to "Export as PDF…". */
  private async showPdf(valid: Valid): Promise<Shown | null> {
    const { cursor } = this.hero;
    await fly(cursor, locate($('#more'), this.opening), 720, valid, 66);
    if (!valid()) return null;
    cursor.tap();
    this.notes.openOptions();
    await wait(240);
    if (!valid()) return null;
    const target = $('#find-pdf');
    await fly(cursor, ringStart(target, this.opening), 390, valid, -15);
    return { target, text: 'Choose Export as PDF to save a copy.' };
  }

  /** Fly to a task: tick it for "check", or stop at the start of its oval for "circle". */
  private async showTask(key: ExampleKey, valid: Valid): Promise<Shown | null> {
    const { notes, opening } = this;
    const { cursor } = this.hero;
    const asked = this.request.value;
    notes.showTicks();
    const index = pickTask(asked, notes.note);
    if (index === null) {
      this.end(true);
      this.say('All done. Uncheck a task to try again.', 3000);
      return null;
    }
    const target = notes.task(index);
    const name = notes.note.items[index] ?? '';
    if (key !== 'check') {
      await fly(cursor, ringStart(target, opening), 690, valid, 53);
      return { target, text: `Here’s “${name}”.` };
    }
    const box = getBox($('.tick', target), opening);
    await fly(cursor, { x: box.x + box.w * 0.53, y: box.y + box.h * 0.51, s: TASK_SIZE }, 740, valid, 34);
    if (!valid()) return null;
    cursor.tap();
    const uncheck = wantsUncheck(asked);
    if (notes.note.checks[index] === uncheck) notes.toggleCheck(index);
    await wait(260);
    if (valid()) {
      const row = getBox(target, opening);
      await fly(cursor, { ...locate(target, opening), x: row.x + row.w + 7 }, 350, valid, 17);
      if (valid()) cursor.aim();
    }
    return { target, text: `${uncheck ? 'Unchecked' : 'Checked'} “${name}”.` };
  }

  /** The handwritten "right here!" next to the circled menu item. */
  private labelBeside(target: Element): void {
    const box = getBox(target, this.demo);
    this.label.hidden = false;
    this.label.style.left = `${box.x + box.w + 28}px`;
    this.label.style.top = `${box.y + 22}px`;
  }

  private blurPrompt(): void {
    const focused = document.activeElement;
    if (focused instanceof HTMLElement && this.command.contains(focused)) focused.blur();
    this.command.classList.remove('is-over');
  }

  private minimizePrompt(): void {
    this.blurPrompt();
    if (this.hero.mode === 'demo' || this.hero.mode === 'settled') this.end();
  }

  private openPrompt(): void {
    if (this.hero.mode === 'settled') this.end(true);
    this.request.focus({ preventScroll: true });
    this.request.select();
    const box = this.command.getBoundingClientRect();
    if (box.top < this.clearTop || box.bottom > window.innerHeight - 60) {
      this.demo.scrollIntoView({ block: 'center', behavior: motion.matches ? 'instant' : 'smooth' });
    }
  }

  private listen(): void {
    const { command, request, keys } = this;
    $('.mac').addEventListener('click', (event) => {
      const target = event.target as Element;
      if (target.closest('.command')) return;
      const button = target.closest('button');
      if (!button) {
        this.end();
        return;
      }
      this.end(true, true);
      this.notes.press(button);
    });
    $('#try').addEventListener('click', () => this.ask('pdf'));
    // "Try the demo" in the shrunken header does the same; without this script it is a jump to #demo.
    $$('[data-try]').forEach((link) =>
      link.addEventListener('click', (event) => {
        event.preventDefault();
        this.ask('pdf');
      }),
    );
    $$('.demo-choices button').forEach((chip) =>
      chip.addEventListener('click', () => this.ask(chip.dataset.example as ExampleKey)),
    );
    request.addEventListener('input', () => {
      this.end(true);
      this.selectExample(intent(request.value));
    });
    request.addEventListener('focus', () => {
      if (this.hero.mode === 'settled') this.end(true);
      request.select();
    });
    command.addEventListener('submit', (event) => {
      event.preventDefault();
      if (this.hero.mode === 'demo') this.end();
      else this.ask();
    });
    this.voice.addEventListener('click', () => this.ask(intent(request.value) ?? 'pdf', true));
    // The waveform in "How it works" plays the PDF example with the sample voice.
    $('.wave').addEventListener('click', () => this.ask('pdf', true));
    // Keep the full prompt visible. Only the width, lift and focus change.
    command.addEventListener('pointerenter', (event) => {
      clearTimeout(this.hoverTimer);
      if (event.pointerType !== 'touch') command.classList.add('is-over');
    });
    command.addEventListener('pointerleave', () => {
      clearTimeout(this.hoverTimer);
      this.hoverTimer = window.setTimeout(() => command.classList.remove('is-over'), 110);
    });
    // The keycaps in "How it works" open the prompt bar, like the real shortcut.
    keys.addEventListener('click', () => {
      clearTimeout(this.keyTimer);
      keys.classList.add('strike');
      this.keyTimer = window.setTimeout(() => keys.classList.remove('strike'), STRIKE_MS);
      this.openPrompt();
    });
  }
}

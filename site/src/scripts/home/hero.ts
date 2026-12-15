/**
 * The big draggable cursor in the hero. It rests at its dock beside the
 * headline, can be dragged or made to loop, and is the cursor the Notes demo
 * borrows. It also keeps the one piece of shared state: which flight is
 * current, and what the cursor is doing.
 */
import { clamp, curve } from '../../lib/geometry';
import { animate, fly, getBox, type Target, type Valid } from '../cursor/anim';
import { DiveCursor } from '../cursor/cursor';
import { motion, wait, type CursorArt } from '../dom';

export type Mode = 'home' | 'drag' | 'return' | 'loop' | 'demo' | 'settled';

/** Trail length of the hero cursor at rest. */
const HERO_TRAIL = 108;
const HERO_SIZE = 96;
/** At rest and while dragged, the cursor is held by its body, not its tip. */
const BODY_GRIP = 0.55;
/** A press that moves less than this many px is a click, not a drag. */
const DRAG_SLOP = 4;
const LAND_PAUSE_MS = 205;

interface Drag {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly hx: number;
  readonly hy: number;
  readonly did: boolean;
}

export class Hero {
  readonly cursor: DiveCursor;
  mode: Mode = 'home';
  private readonly opening: HTMLElement;
  private readonly dock: HTMLElement;
  private trip = 0;
  private drag: Drag | null = null;

  constructor(opening: HTMLElement, dock: HTMLElement, art: CursorArt) {
    this.opening = opening;
    this.dock = dock;
    this.cursor = new DiveCursor(opening, { ...art, size: HERO_SIZE, length: HERO_TRAIL, button: true });
    const { actor } = this.cursor;
    actor.setAttribute('aria-label', 'Drag the yellow cursor or press to make it loop');
    actor.title = 'Drag me, or click for a loop';
    this.home();
    void document.fonts.ready.then(() => {
      if (this.mode === 'home') this.home();
    });
    actor.addEventListener('pointerdown', this.onDown);
    actor.addEventListener('pointermove', this.onMove);
    actor.addEventListener('pointerup', this.onRelease);
    actor.addEventListener('lostpointercapture', this.onRelease);
    // A keyboard "click" (no pointer detail) plays the loop too.
    actor.addEventListener('click', (event) => {
      if (!event.detail && this.mode === 'home') void this.loop();
    });
  }

  /** Start a new flight. Every flight started earlier stops being valid. */
  begin(): Valid {
    const id = ++this.trip;
    return () => id === this.trip;
  }

  /** The dock's spot, in the opening's coordinates. */
  homePos(): Target {
    const r = getBox(this.dock, this.opening);
    return { x: r.x + (0.07 + 0.51 * BODY_GRIP) * r.w, y: r.y + (0.06 + 0.66 * BODY_GRIP) * r.h, s: r.w };
  }

  /** Put the cursor back on its dock, ready to be dragged. */
  home(): void {
    const { cursor } = this;
    this.rest();
    cursor.setGrip(BODY_GRIP);
    const pos = this.homePos();
    cursor.place(pos.x, pos.y, pos.s, true);
    cursor.actor.style.pointerEvents = 'auto';
    cursor.actor.tabIndex = 0;
    this.dock.classList.remove('away');
  }

  /** Hide the resting loop and "drag me!", and take the cursor out of reach. */
  hideCoil(): void {
    this.dock.classList.add('away');
    this.cursor.actor.style.pointerEvents = 'none';
    this.cursor.actor.tabIndex = -1;
  }

  /** Fly back to the dock from wherever the demo left the cursor. */
  flyHome(valid: Valid): void {
    this.mode = 'return';
    this.hideCoil();
    this.rest();
    this.cursor.setGrip(BODY_GRIP);
    void fly(this.cursor, this.homePos(), 480, valid, 65).then(() => this.land(valid));
  }

  /** Forget a drag in progress (Escape, or the window was resized). */
  dropDrag(): void {
    this.drag = null;
  }

  /** Back to the mascot and its long lace, after a task. */
  private rest(): void {
    this.cursor.setTask(false);
    this.cursor.length = HERO_TRAIL;
  }

  private async land(valid: Valid): Promise<void> {
    if (!valid()) return;
    this.cursor.aim();
    if (!motion.matches) await wait(LAND_PAUSE_MS);
    if (!valid()) return;
    this.mode = 'home';
    this.home();
    this.cursor.tap();
  }

  private moveHomeAfterDrag(): void {
    const valid = this.begin();
    this.mode = 'return';
    this.hideCoil();
    const to = this.homePos();
    const bend = Math.min(74, Math.abs(this.cursor.x - to.x) * 0.22);
    void fly(this.cursor, to, 560, valid, bend).then(() => this.land(valid));
  }

  private async loop(): Promise<void> {
    const valid = this.begin();
    const { cursor, opening } = this;
    const p = this.homePos();
    const scale = Math.min(1, opening.clientWidth / 1200);
    this.mode = 'loop';
    this.hideCoil();
    const radius = Math.min(scale * 115, opening.clientWidth - p.x - p.s * 0.59);
    await animate(
      1340,
      (t) => {
        const a = curve(t) * Math.PI * 2;
        cursor.place(
          p.x + radius * Math.sin(a),
          p.y + scale * 110 * (1 - Math.cos(a)),
          p.s * (0.9 + 0.1 * Math.cos(a)),
        );
      },
      valid,
    );
    void this.land(valid);
  }

  private readonly onDown = (event: PointerEvent): void => {
    if (event.button !== 0 || this.mode !== 'home') return;
    const { cursor } = this;
    cursor.actor.setPointerCapture(event.pointerId);
    this.drag = { id: event.pointerId, x: event.clientX, y: event.clientY, hx: cursor.x, hy: cursor.y, did: false };
    this.mode = 'drag';
    this.dock.classList.add('away');
  };

  private readonly onMove = (event: PointerEvent): void => {
    const { drag, cursor, opening } = this;
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.did && Math.abs(dx) + Math.abs(dy) > DRAG_SLOP) this.drag = { ...drag, did: true };
    const margin = cursor.size * 0.59;
    cursor.place(
      clamp(drag.hx + dx, margin, opening.clientWidth - margin),
      clamp(drag.hy + dy, margin, opening.offsetHeight - margin),
    );
  };

  private readonly onRelease = (event: PointerEvent): void => {
    const { drag } = this;
    if (!drag || drag.id !== event.pointerId) return;
    this.drag = null;
    if (drag.did) this.moveHomeAfterDrag();
    else void this.loop();
  };
}

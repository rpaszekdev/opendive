/** "How it works": three steps, each with a small picture the cursor acts in. */
import { STEPS } from '../../data/steps';
import { fly, getBox, type Target } from '../cursor/anim';
import { DiveCursor, TASK_SIZE, TASK_TRAIL } from '../cursor/cursor';
import { $, $$, type CursorArt } from '../dom';
import { circle, resetRing, ringStart } from '../cursor/sketch';

const WALK_SIZE = 50;
const WALK_TRAIL = 86;
const LAST_STEP = STEPS.length - 1;

export class Stepper {
  private readonly stage = $('.stage');
  private readonly walk: DiveCursor;
  private step = 0;
  private version = 0;

  constructor(art: CursorArt) {
    this.walk = new DiveCursor(this.stage, { ...art, size: WALK_SIZE, length: WALK_TRAIL });
    $$('[data-step]').forEach((button, index) => button.addEventListener('click', () => this.select(index)));
    $('#next-step').addEventListener('click', () => this.select((this.step + 1) % STEPS.length));
    this.select(0, true);
  }

  /** Redraw the current step with no animation (after the window changed width). */
  refresh(): void {
    this.select(this.step, true);
  }

  private select(index: number, snap = false): void {
    const copy = STEPS[index];
    if (!copy) return;
    const { stage, walk } = this;
    this.step = index;
    const version = ++this.version;
    const current = () => version === this.version;
    $$('.steps button').forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    stage.dataset.stage = String(index);
    $('.explain h3').textContent = copy.title;
    $('.explain p').textContent = copy.body;
    $('.written').textContent = copy.note;
    $('#next-step').textContent = index === LAST_STEP ? 'Start again' : 'Next step';
    resetRing(stage);
    const target = $('.mini-target');
    // The mascot waits in step 1; the mini cursor does the pointing and the drawing.
    walk.setTask(index !== 0);
    walk.length = index ? TASK_TRAIL : WALK_TRAIL;
    const to = this.destination(index, target);
    if (snap) walk.place(to.x, to.y, to.s, true);
    void fly(walk, to, snap ? 0 : 520, current, index === LAST_STEP ? 10 : 43).then(() => {
      if (!current()) return;
      if (index === LAST_STEP) void circle(stage, target, current, snap ? 0 : 990, walk);
      else walk.aim();
    });
  }

  /** Step 1 waits in the corner, step 2 points at the menu item, step 3 starts its oval. */
  private destination(index: number, target: Element): Target {
    const { stage } = this;
    if (index === LAST_STEP) return ringStart(target, stage);
    if (index === 0) return { x: stage.clientWidth - 65, y: stage.clientHeight - 100, s: 47 };
    const r = getBox(target, stage);
    return { x: r.x + r.w - 15, y: r.y + r.h - 4, s: TASK_SIZE };
  }
}

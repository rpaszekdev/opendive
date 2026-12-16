/**
 * The yellow cursor: a sprite that turns to face the way it travels and drags
 * a short shoelace trail behind its notch. The caller supplies positions in
 * CSS pixels relative to the host element.
 *
 * It has two looks: the big mascot at rest, and a mini one while it works on a
 * task (pointing, clicking, drawing).
 */
import { clamp, wrapAngle, type Point } from '../../lib/geometry';
import { MEMORY, Trail } from './trail';

// Local coordinates measured from the artwork, expressed in sprite widths.
const TIP: Point = { x: 0.07, y: 0.06 };
const BACK: Point = { x: 0.51, y: 0.66 };
/** The way the artwork points when it is not turned. */
const REST = Math.atan2(-BACK.y, -BACK.x);

/** Cursor size while it works on a task, and while it draws with its tip. */
export const TASK_SIZE = 24;
export const NIB_SIZE = 20;
/** Trail length in px while it works on a task. */
export const TASK_TRAIL = 43;
/** In task mode the lace is thin and a little see-through, whatever the size. */
const TASK_LACE = { weight: 0.48, opacity: '0.7' } as const;
const SHADOW = 'drop-shadow(0 3px 2px #35180320) drop-shadow(0 7px 7px #30290b21)';
const TASK_SHADOW = 'drop-shadow(0 1px 1.2px #3a2a1240)';

export interface CursorOptions {
  /** URL of the cursor artwork. */
  readonly image: string;
  /** URL of the mini artwork for task mode. Without one the big sprite stays. */
  readonly taskImage?: string;
  readonly size?: number;
  /** Trail length in px; 0 turns the trail off. */
  readonly length?: number;
  /** True makes the cursor a focusable button (the draggable one in the hero). */
  readonly button?: boolean;
}

// A sprite is animation state by nature: position, tilt and trail change on
// every frame, so this class keeps them as fields instead of copying objects.
export class DiveCursor {
  readonly host: HTMLElement;
  readonly actor: HTMLElement;
  x = 0;
  y = 0;
  size: number;
  length: number;

  private readonly img: HTMLImageElement;
  private readonly image: string;
  private readonly taskImage: string;
  /** Keeps the mini sprite loaded, so the swap shows no empty frame. */
  private readonly warm = new Image();
  private task = false;
  private readonly trail = new Trail();
  private readonly motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  private readonly accessibility = (): void => this.place(this.x, this.y, this.size, true);
  private grip = 0;
  private tilt = 0;
  private goal = 0;
  private turnSign = 1;
  private sampleX = 0;
  private sampleY = 0;
  private lastX = 0;
  private lastY = 0;
  private lastFrame = 0;
  private moved = 0;
  private raf = 0;
  private axis: Point = { x: 0, y: 0 };
  private tip: Point = { x: 0, y: 0 };
  private anchor: Point = { x: 0, y: 0 };

  constructor(host: HTMLElement, { image, taskImage = image, size = 40, length = 88, button = false }: CursorOptions) {
    this.host = host;
    this.image = image;
    this.taskImage = taskImage;
    this.warm.src = taskImage;
    this.size = size;
    this.length = length;
    const actor = document.createElement(button ? 'button' : 'span');
    actor.className = 'dive-cursor';
    if (actor instanceof HTMLButtonElement) actor.type = 'button';
    else actor.setAttribute('aria-hidden', 'true');
    // transition:none because this script moves the element every frame. A page rule that
    // eases every button's transform would leave the body trailing behind its own lace.
    actor.style.cssText =
      'position:absolute;display:block;left:0;top:0;margin:0;padding:0;border:0;background:none;z-index:12;touch-action:none;user-select:none;line-height:0;-webkit-tap-highlight-color:transparent;transition:none';
    if (!button) actor.style.pointerEvents = 'none';
    this.actor = actor;
    this.img = new Image();
    this.img.alt = '';
    this.img.draggable = false;
    this.img.decoding = 'sync';
    this.img.src = image;
    this.img.style.cssText = `width:100%;height:100%;pointer-events:none;display:block;filter:${SHADOW};transform-origin:7% 6%`;
    actor.append(this.img);
    host.append(this.trail.canvas, actor);
    this.place(0, 0, size, true);
    this.motion.addEventListener('change', this.accessibility);
  }

  /**
   * A guide rotates on its tip. A grabbed mascot rotates on its body.
   * Rebase coordinates without moving a single pixel when switching grips.
   */
  setGrip(fraction = 0): void {
    const grip = clamp(fraction, 0, 1);
    if (this.grip === grip) return;
    this.x = this.tip.x + this.axis.x * grip;
    this.y = this.tip.y + this.axis.y * grip;
    this.grip = grip;
    this.sampleX = this.x;
    this.sampleY = this.y;
    this.redraw();
  }

  /**
   * Switch to the mini sprite for task work, or back to the mascot. Both share
   * one tip and one notch, so position, bearing and trail carry over.
   */
  setTask(active: boolean): void {
    if (this.task === active) return;
    this.task = active;
    this.img.src = active ? this.taskImage : this.image;
    this.img.style.filter = active ? TASK_SHADOW : SHADOW;
    this.trail.canvas.style.opacity = active ? TASK_LACE.opacity : '1';
  }

  /** Explicit aim for landing on a target. Free movement keeps its last bearing. */
  aim(angle = REST): void {
    if (this.motion.matches) return;
    this.steer(angle);
    this.wake(performance.now());
  }

  /** Move to (x, y). `snap` jumps there with no turn and no trail. */
  place(x: number, y: number, size = this.size, snap = false): void {
    const now = performance.now();
    this.x = x;
    this.y = y;
    if (this.size !== size || !this.actor.style.width) {
      this.actor.style.width = this.actor.style.height = `${size}px`;
      this.size = size;
    }
    if (snap || this.motion.matches) {
      this.sleep();
      this.resetAim();
      this.sampleX = x;
      this.sampleY = y;
      this.redraw();
      this.lastFrame = this.moved = now;
      this.trail.clear();
      return;
    }
    const dx = x - this.sampleX;
    const dy = y - this.sampleY;
    // Accumulate short moves across events so slow drags still turn, but
    // subpixel jitter at rest and one-pixel trackpad noise never spin the body.
    if (Math.hypot(dx, dy) >= 1.65) {
      this.steer(Math.atan2(dy, dx));
      this.sampleX = x;
      this.sampleY = y;
    }
    const distance = Math.hypot(x - this.lastX, y - this.lastY);
    if (distance > 0.001) {
      this.trail.advance(distance, now, now - this.moved > MEMORY, this.anchor, this.length);
      this.moved = now;
    }
    this.redraw();
    this.trail.sample(this.anchor, now, this.length);
    this.wake(now);
  }

  /** A quick squeeze, as if it clicked. */
  tap(): void {
    if (this.motion.matches) return;
    this.img.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(.81)', offset: 0.32 },
        { transform: 'scale(1.05)', offset: 0.7 },
        { transform: 'scale(1)' },
      ],
      { duration: 270, easing: 'ease-in-out' },
    );
  }

  destroy(): void {
    this.sleep();
    this.motion.removeEventListener('change', this.accessibility);
    this.trail.canvas.remove();
    this.actor.remove();
  }

  private resetAim(): void {
    this.tilt = this.goal = 0;
    this.turnSign = 1;
  }

  private steer(angle: number): void {
    let step = wrapAngle(angle - REST - this.tilt);
    // At exactly 180° both routes are valid. Keep the existing turn direction.
    if (Math.PI - Math.abs(step) < 0.035 && Math.sign(step) !== this.turnSign) {
      step += this.turnSign * 2 * Math.PI;
    } else if (Math.abs(step) > 0.06) {
      this.turnSign = Math.sign(step);
    }
    this.goal = this.tilt + step;
  }

  private wake(now: number): void {
    if (this.raf) return;
    this.lastFrame = now;
    this.raf = requestAnimationFrame(this.frame);
  }

  private sleep(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private redraw(): void {
    const { x, y, size, tilt, grip } = this;
    const c = Math.cos(tilt);
    const s = Math.sin(tilt);
    const dx = size * (BACK.x * c - BACK.y * s);
    const dy = size * (BACK.y * c + BACK.x * s);
    this.axis = { x: dx, y: dy };
    this.tip = { x: x - grip * dx, y: y - grip * dy };
    this.anchor = { x: this.tip.x + dx, y: this.tip.y + dy };
    this.lastX = x;
    this.lastY = y;
    const px = TIP.x + grip * BACK.x;
    const py = TIP.y + grip * BACK.y;
    this.actor.style.transformOrigin = `${px * 100}% ${py * 100}%`;
    this.actor.style.transform = `translate3d(${x - size * px}px,${y - size * py}px,0) rotate(${tilt}rad)`;
    this.trail.follow(this.anchor);
  }

  private readonly frame = (time: number): void => {
    this.raf = 0;
    if (this.motion.matches) {
      this.accessibility();
      return;
    }
    const now = Math.max(time, this.lastFrame, this.moved, this.trail.newest);
    const dt = clamp(now - this.lastFrame, 0, 52);
    this.lastFrame = now;
    const error = this.goal - this.tilt;
    // Exponential steering is independent of refresh rate. Bound the angular
    // speed on reversals and keep angles unwrapped through the ±pi seam.
    const turn = clamp(error * (1 - Math.exp(-dt / 24)), -0.033 * dt, 0.033 * dt);
    this.tilt = Math.abs(error - turn) < 0.004 ? this.goal : this.tilt + turn;
    this.redraw();
    this.trail.sample(this.anchor, now, this.length);
    const idle = now - this.moved;
    if (idle > MEMORY + 40 && this.tilt === this.goal) {
      this.trail.clear();
      return;
    }
    const weight = this.task ? TASK_LACE.weight : clamp(this.size / 50, 0.78, 1.18);
    this.trail.paint(this.anchor, now, idle, this.length, weight);
    this.raf = requestAnimationFrame(this.frame);
  };
}

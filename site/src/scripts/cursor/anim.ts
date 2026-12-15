/** Timed motion: one animation loop, and the arced flight every cursor uses. */
import { clamp, curve } from '../../lib/geometry';
import { TASK_SIZE, type DiveCursor } from './cursor';
import { motion } from '../dom';

/** False once something newer has started; a stale animation then stops by itself. */
export type Valid = () => boolean;

export interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** A place to fly to, with the cursor size on arrival. */
export interface Target {
  readonly x: number;
  readonly y: number;
  readonly s: number;
}

/** An element's box in the coordinates of `container`. */
export function getBox(element: Element, container: Element): Box {
  const r = element.getBoundingClientRect();
  const h = container.getBoundingClientRect();
  return { x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height };
}

/** Where the cursor tip rests on an element: its lower right. */
export function locate(element: Element, container: Element, size = TASK_SIZE): Target {
  const r = getBox(element, container);
  return { x: r.x + r.w * 0.81, y: r.y + r.h * 0.79, s: size };
}

/**
 * Call `step` with 0..1 over `ms`. With reduced motion (or ms = 0) it jumps
 * straight to the end state.
 */
export function animate(ms: number, step: (t: number) => void, valid: Valid = () => true): Promise<void> {
  if (motion.matches || !ms) {
    if (valid()) step(1);
    return Promise.resolve();
  }
  const start = performance.now();
  return new Promise((resolve) => {
    function tick(time: number): void {
      if (!valid()) {
        resolve();
        return;
      }
      const t = clamp((time - start) / ms, 0, 1);
      step(t);
      if (t < 1) requestAnimationFrame(tick);
      else resolve();
    }
    requestAnimationFrame(tick);
  });
}

/** Fly a cursor to `dest` along a shallow arc. `bend` lifts the middle of the path. */
export function fly(cursor: DiveCursor, dest: Target, ms: number, valid: Valid, bend = 0): Promise<void> {
  const { x, y, size } = cursor;
  return animate(
    ms,
    (t) => {
      const f = curve(t);
      const arc = Math.sin(f * Math.PI);
      cursor.place(
        x + (dest.x - x) * f + bend * arc * 0.5,
        y + (dest.y - y) * f - bend * arc,
        size + (dest.s - size) * f,
      );
    },
    valid,
  );
}

/**
 * Everything drawn by hand: the marker stroke under a word, the loose line
 * behind the resting cursor, and the yellow oval the cursor sketches around
 * its answer. The ink and the resting loop echo the same curves.
 */
import { clamp, curve, ovalPoint } from '../../lib/geometry';
import { animate, getBox, type Target, type Valid } from './anim';
import { NIB_SIZE, TASK_SIZE, type DiveCursor } from './cursor';
import { $ } from '../dom';

const MARKER = '#ffda21';
const RING = { ink: '#ffcb0b', inkWidth: 2.6, edge: '#b6871255', edgeWidth: 3.6 } as const;
/** The oval is this much wider and taller than what it circles. */
const RING_GROW = { w: 34, h: 24 } as const;
/** The cursor shrinks to a pen nib (NIB_SIZE) while it draws; its lace is no longer than this. */
const NIB_TRAIL = 28;
const RING_STEPS = 144;

function context(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser has no 2D canvas.');
  return ctx;
}

/** The yellow swipe under a word, with a thin second pass. Drawn for a 620 × 64 canvas. */
export function drawMarker(canvas: HTMLCanvasElement): void {
  const ink = context(canvas);
  ink.lineCap = 'round';
  ink.strokeStyle = MARKER;
  ink.lineWidth = 28;
  ink.beginPath();
  ink.moveTo(20, 41);
  ink.bezierCurveTo(173, 12, 395, 10, 593, 39);
  ink.stroke();
  ink.lineWidth = 6;
  ink.beginPath();
  ink.moveTo(38, 59);
  ink.quadraticCurveTo(217, 28, 511, 36);
  ink.stroke();
}

/** The loose line that trails off the resting cursor. Drawn for a 590 × 340 canvas. */
export function drawCoil(canvas: HTMLCanvasElement): void {
  const c = context(canvas);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(25, 26);
  c.bezierCurveTo(105, 220, 338, 237, 361, 132);
  c.bezierCurveTo(382, 45, 218, 101, 304, 214);
  c.bezierCurveTo(364, 294, 501, 271, 586, 193);
  const dark = c.createLinearGradient(36, 40, 550, 238);
  dark.addColorStop(0, '#1c283b');
  dark.addColorStop(0.52, '#1b3046bd');
  dark.addColorStop(1, '#24314b00');
  c.strokeStyle = dark;
  c.lineWidth = 4;
  c.stroke();
  const high = c.createLinearGradient(50, 90, 480, 206);
  high.addColorStop(0, '#ffcb13');
  high.addColorStop(1, '#ffdd2610');
  c.strokeStyle = high;
  c.lineWidth = 2;
  c.stroke();
}

const ring = (container: Element) => $<HTMLCanvasElement>('.ring', container);

/** Hide and wipe the oval of a container. */
export function resetRing(container: Element): void {
  const canvas = ring(container);
  canvas.hidden = true;
  context(canvas).clearRect(0, 0, canvas.width, canvas.height);
}

/** Where the pen starts the oval around `element`, in `container` coordinates. */
export function ringStart(element: Element, container: Element): Target {
  const r = getBox(element, container);
  const p = ovalPoint(r.w + RING_GROW.w, r.h + RING_GROW.h, 0);
  return { x: r.x - RING_GROW.w / 2 + p.x, y: r.y - RING_GROW.h / 2 + p.y, s: NIB_SIZE };
}

/**
 * The cursor draws the oval around `element`. The oval lives on the `.ring`
 * canvas of `container`; the cursor may live in a different host.
 */
export async function circle(
  container: Element,
  element: Element,
  valid: Valid,
  ms: number,
  cursor: DiveCursor,
): Promise<void> {
  const canvas = ring(container);
  const r = getBox(element, container);
  const w = r.w + RING_GROW.w;
  const h = r.h + RING_GROW.h;
  const left = r.x - RING_GROW.w / 2;
  const top = r.y - RING_GROW.h / 2;
  canvas.hidden = false;
  Object.assign(canvas.style, { left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${h}px` });
  const g = context(canvas);
  canvas.width = w * 2;
  canvas.height = h * 2;
  g.scale(2, 2);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const origin = getBox(container, cursor.host);
  const oldLength = cursor.length;
  cursor.length = Math.min(NIB_TRAIL, oldLength);
  await animate(
    ms,
    (t) => {
      // Slow down at the two tight ends of the oval.
      const u = t - Math.sin(t * 2 * Math.PI) * 0.052;
      const nib = ovalPoint(w, h, u);
      cursor.place(
        origin.x + left + nib.x,
        origin.y + top + nib.y,
        NIB_SIZE + (TASK_SIZE - NIB_SIZE) * curve(clamp((t - 0.84) / 0.16, 0, 1)),
      );
      g.clearRect(0, 0, w, h);
      g.beginPath();
      for (let i = 0; i < Math.ceil(u * RING_STEPS); i++) {
        const p = ovalPoint(w, h, i / RING_STEPS);
        if (i) g.lineTo(p.x, p.y);
        else g.moveTo(p.x, p.y);
      }
      g.lineTo(nib.x, nib.y);
      g.strokeStyle = RING.edge;
      g.lineWidth = RING.edgeWidth;
      g.stroke();
      g.strokeStyle = RING.ink;
      g.lineWidth = RING.inkWidth;
      g.stroke();
    },
    valid,
  );
  if (valid()) {
    cursor.length = oldLength;
    cursor.aim();
  }
}

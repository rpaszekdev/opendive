/**
 * The short yellow "shoelace" that follows the cursor. It owns one canvas
 * that travels with the cursor's notch, and a short memory of where the notch
 * has been. Positions are CSS pixels relative to the cursor's host.
 */
import { clamp, type Point } from '../../lib/geometry';

/** How long (ms) the lace remembers a point. */
export const MEMORY = 265;
/** Side of the square canvas, in CSS pixels. */
const SIDE = 560;
const MID = SIDE / 2;
const MAX_NODES = 180;
const LACE = '#ffda3b';
const LACE_EDGE = '#80531c';

interface Node extends Point {
  readonly time: number;
}

/** Distance travelled so far at a moment in time. */
interface Mile {
  readonly time: number;
  readonly d: number;
}

interface Dot extends Point {
  /** Distance from the notch along the lace. */
  readonly d: number;
}

// The samples and the canvas are per-frame working state, so this class
// updates them in place rather than copying 180 points sixty times a second.
export class Trail {
  readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly nodes: Node[] = [];
  private readonly travel: Mile[] = [];
  private odometer = 0;

  constructor() {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = canvas.height = SIDE * ratio;
    canvas.style.cssText =
      'pointer-events:none;position:absolute;top:0;left:0;z-index:11;width:560px;height:560px;max-width:none';
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('This browser has no 2D canvas.');
    ctx.scale(ratio, ratio);
    this.canvas = canvas;
    this.ctx = ctx;
  }

  /** Time of the newest sample, or 0. */
  get newest(): number {
    return this.nodes.at(-1)?.time ?? 0;
  }

  /** Keep the drawn head attached to the notch, even between a pointer event and a paint. */
  follow(anchor: Point): void {
    this.canvas.style.transform = `translate3d(${anchor.x - MID}px,${anchor.y - MID}px,0)`;
  }

  /**
   * The cursor moved `distance` px at `now`. `anchor` is the notch before the
   * move, `stale` says the previous move is older than the memory.
   */
  advance(distance: number, now: number, stale: boolean, anchor: Point, length: number): void {
    // Rotation alone shouldn't paint a big loop around a stationary tip.
    if (stale) {
      this.travel.length = 0;
      this.nodes.length = 0;
    }
    if (!this.travel.length) {
      this.travel.push({ time: now - 16, d: this.odometer });
      this.sample(anchor, now - 16, length);
    }
    this.odometer += distance;
    this.travel.push({ time: now, d: this.odometer });
  }

  sample(anchor: Point, now: number, length: number): void {
    if (length <= 0) return;
    const { x, y } = anchor;
    const history = this.nodes;
    const last = history.at(-1);
    if (last && Math.hypot(last.x - x, last.y - y) < 0.45) return;
    // Do not connect separate gestures. Retain the actual curved path
    // traveled by the notch, including several samples within a display frame.
    if (last && now - last.time > MEMORY) history.length = 0;
    history.push({ x, y, time: now });
    while (history.length > 2 && ((history[1]?.time ?? now) < now - MEMORY || history.length > MAX_NODES)) {
      history.shift();
    }
  }

  clear(): void {
    this.nodes.length = 0;
    this.travel.length = 0;
    this.ctx.clearRect(0, 0, SIDE, SIDE);
  }

  /** Draw the lace. `idle` is the time since the cursor last moved; `weight` scales its thickness. */
  paint(anchor: Point, now: number, idle: number, length: number, weight: number): void {
    const { ctx } = this;
    ctx.clearRect(0, 0, SIDE, SIDE);
    const fade = 1 - clamp((idle - 48) / 225, 0, 1);
    if (!fade || length <= 0 || this.nodes.length < 2) return;
    const { points, total } = this.path(anchor, now, length, fade);
    if (total < 2) return;
    const alpha = fade * clamp(total / 16, 0, 1);
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass ? LACE : LACE_EDGE;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1] as Dot;
        const b = points[i] as Dot;
        const c = points[i + 1] ?? b;
        const strength = Math.sqrt(1 - ((a.d + b.d) * 0.5) / total);
        ctx.globalAlpha = alpha * strength * (pass ? 0.96 : 0.61);
        ctx.lineWidth = (pass ? 2.45 : 3.85) * weight * (0.23 + 0.77 * strength);
        ctx.beginPath();
        if (i === 1) ctx.moveTo(a.x, a.y);
        else ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2);
        ctx.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /**
   * Walk backwards from the notch by arc length. Trim the last link rather
   * than snapping to the nearest sample; the caller softens the bends.
   */
  private path(anchor: Point, now: number, length: number, fade: number): { points: Dot[]; total: number } {
    const points: Dot[] = [{ x: MID, y: MID, d: 0 }];
    let total = 0;
    while (this.travel.length > 1 && (this.travel[1] as Mile).time < now - MEMORY) this.travel.shift();
    const distance = this.odometer - (this.travel[0]?.d ?? this.odometer);
    const limit = Math.min(MID - 8, length, distance * 1.08) * Math.pow(fade, 0.78);
    for (let i = this.nodes.length - 1; i >= 0 && total < limit; i--) {
      const node = this.nodes[i] as Node;
      const a = points.at(-1) as Dot;
      const dx = node.x - anchor.x + MID - a.x;
      const dy = node.y - anchor.y + MID - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 1.6) continue;
      const next = this.nodes[i + 1];
      const maxAge =
        next && node.time < now - MEMORY
          ? clamp((next.time - now + MEMORY) / Math.max(0.001, next.time - node.time), 0, 1)
          : 1;
      const ratio = Math.min(1, (limit - total) / dist, maxAge);
      const n = Math.max(1, Math.ceil((dist * ratio) / 4));
      for (let j = 1; j <= n; j++) {
        const t = (ratio * j) / n;
        points.push({ x: a.x + dx * t, y: a.y + dy * t, d: total + dist * t });
      }
      total += dist * ratio;
      if (maxAge < 1) break;
    }
    return { points, total };
  }
}

/** Small maths shared by the cursor, its trail and the hand-drawn oval. Pure functions. */

export interface Point {
  readonly x: number;
  readonly y: number;
}

export const clamp = (value: number, low: number, high: number): number =>
  Math.max(low, Math.min(value, high));

/** Smoothstep: the ease every flight uses. */
export const curve = (t: number): number => t * t * (3 - 2 * t);

/** Bring an angle back into -π..π. */
export const wrapAngle = (angle: number): number => Math.atan2(Math.sin(angle), Math.cos(angle));

/** The oval is drawn a little past a full turn, so its end overlaps its start like a pen stroke. */
const OVAL_SWEEP = Math.PI * 2 + 0.91;

/**
 * A point on the hand-drawn oval inside a w × h box, for t in 0..1.
 * The pen nib and its ink share this path, wobble and overdraw included.
 */
export function ovalPoint(w: number, h: number, t: number): Point {
  const a = t * OVAL_SWEEP;
  return {
    x: w / 2 + Math.cos(a) * (w / 2 - 5) + Math.cos(a * 3 + 1) * 1.5,
    y:
      h / 2 +
      Math.sin(a) * (h / 2 - 8) -
      Math.cos(a) * 3 +
      Math.sin(a * 4 - 0.4) * 0.9 +
      (t - 0.5) * 5,
  };
}

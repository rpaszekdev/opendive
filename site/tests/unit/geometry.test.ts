import { describe, expect, it } from 'vitest';
import { clamp, curve, ovalPoint, wrapAngle } from '../../src/lib/geometry';

describe('clamp', () => {
  it('keeps a value inside its range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(clamp(42, 0, 10)).toBe(10);
  });
});

describe('curve', () => {
  it('eases from 0 to 1 and is symmetric around the middle', () => {
    expect(curve(0)).toBe(0);
    expect(curve(1)).toBe(1);
    expect(curve(0.5)).toBe(0.5);
    expect(curve(0.25) + curve(0.75)).toBeCloseTo(1);
    expect(curve(0.25)).toBeLessThan(0.25);
  });
});

describe('wrapAngle', () => {
  it('brings any angle back into -π..π', () => {
    expect(wrapAngle(0)).toBeCloseTo(0);
    expect(wrapAngle(3 * Math.PI)).toBeCloseTo(Math.PI);
    expect(wrapAngle(-2.5 * Math.PI)).toBeCloseTo(-Math.PI / 2);
  });
});

describe('ovalPoint', () => {
  const W = 200;
  const H = 60;

  it('starts at the right edge, a little above the middle', () => {
    const start = ovalPoint(W, H, 0);
    expect(start.x).toBeGreaterThan(W - 10);
    expect(start.y).toBeGreaterThan(H / 2 - 8);
    expect(start.y).toBeLessThan(H / 2);
  });

  it('stays inside its box all the way round', () => {
    for (let i = 0; i <= 100; i++) {
      const { x, y } = ovalPoint(W, H, i / 100);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(W);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(H);
    }
  });

  it('overdraws past a full turn, so the end sits beyond the start like a pen stroke', () => {
    const start = ovalPoint(W, H, 0);
    const end = ovalPoint(W, H, 1);
    // 0.91 rad past the start: lower (the stroke goes clockwise on screen) and further left.
    expect(end.y).toBeGreaterThan(start.y);
    expect(end.x).toBeLessThan(start.x);
  });
});

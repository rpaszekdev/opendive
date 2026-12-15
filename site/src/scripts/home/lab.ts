/** The cursor lab: a pad to move the cursor around, with sliders for its size and trail. */
import { clamp, curve } from '../../lib/geometry';
import { animate, fly } from '../cursor/anim';
import { DiveCursor } from '../cursor/cursor';
import { $, motion, setIcon } from '../dom';

const DEFAULT_SIZE = 48;
const DEFAULT_TRAIL = 92;
const PLAY = 'Play a loop';
const STOP = 'Stop loop';
const ARROWS: Readonly<Record<string, readonly [number, number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowDown: [0, 1],
  ArrowUp: [0, -1],
};

export class Lab {
  private readonly pad = $('.pad');
  private readonly play = $('.pad-play');
  private readonly sizeInput = $<HTMLInputElement>('#size');
  private readonly lengthInput = $<HTMLInputElement>('#length');
  private readonly cursor: DiveCursor;
  private loopId = 0;

  constructor(image: string) {
    this.cursor = new DiveCursor(this.pad, { image, size: DEFAULT_SIZE, length: DEFAULT_TRAIL });
    this.listen();
    motion.addEventListener('change', this.applyMotion);
    this.applyMotion();
    this.neutral();
  }

  /** Stop the figure eight, if it is playing. */
  readonly stop = (): void => {
    this.loopId++;
    setIcon(this.play, 'Play');
    this.play.setAttribute('aria-label', PLAY);
  };

  /** Put the cursor back at its resting spot. */
  neutral(): void {
    const { pad } = this;
    this.cursor.place(pad.clientWidth * 0.53, pad.clientHeight * 0.49, Number(this.sizeInput.value), true);
  }

  private get size(): number {
    return Number(this.sizeInput.value);
  }

  private get playing(): boolean {
    return this.play.getAttribute('aria-label') === STOP;
  }

  private update(): void {
    const { cursor } = this;
    const length = Number(this.lengthInput.value);
    $('#size-label').textContent = `${this.sizeInput.value} px`;
    $('#length-label').textContent = length ? `${this.lengthInput.value} px` : 'Off';
    cursor.length = length;
    cursor.place(cursor.x, cursor.y, this.size);
  }

  private readonly runLoop = (): void => {
    if (this.playing) {
      this.stop();
      return;
    }
    const { cursor, pad } = this;
    const id = ++this.loopId;
    const w = pad.clientWidth;
    const h = pad.clientHeight;
    const s = cursor.size;
    setIcon(this.play, 'Square');
    this.play.setAttribute('aria-label', STOP);
    const valid = () => id === this.loopId;
    const cx = w / 2;
    const cy = h * 0.53;
    // Start and finish at the crossing. Entry and exit share the same tangent.
    const rx = Math.min(w * 0.31, (w - s * 1.6) / 2);
    const ry = Math.min(h * 0.238, (h - s * 1.6) / 2);
    void fly(cursor, { x: cx, y: cy, s }, 310, valid, 14)
      .then(() => {
        if (!valid()) return undefined;
        return animate(
          2530,
          (t) => {
            const a = curve(t) * Math.PI * 2;
            cursor.place(cx + Math.sin(a) * rx, cy + Math.sin(2 * a) * ry);
          },
          valid,
        );
      })
      .then(() => {
        if (!valid()) return;
        this.stop();
        cursor.tap();
      });
  };

  private readonly move = (event: PointerEvent): void => {
    if ((event.target as Element).closest('button')) return;
    if (this.playing) this.stop();
    const { pad } = this;
    const r = pad.getBoundingClientRect();
    const x = event.clientX - r.left - pad.clientLeft;
    const y = event.clientY - r.top - pad.clientTop;
    this.cursor.place(
      clamp(x, 0, r.width - 4),
      clamp(y, 0, r.height - 4),
      this.size,
      event.type === 'pointerenter',
    );
  };

  private ripple(): void {
    const { cursor, pad } = this;
    cursor.tap();
    if (motion.matches) return;
    const ring = document.createElement('span');
    ring.className = 'ripple';
    ring.style.left = `${cursor.x - 30}px`;
    ring.style.top = `${cursor.y - 30}px`;
    pad.append(ring);
    ring.animate(
      [
        { transform: 'scale(.16)', opacity: 0.8 },
        { transform: 'scale(1.3)', opacity: 0 },
      ],
      { duration: 540, easing: 'ease-out' },
    ).onfinish = () => ring.remove();
  }

  private readonly onKey = (event: KeyboardEvent): void => {
    const { cursor, pad } = this;
    if (event.target !== pad) return;
    const arrow = ARROWS[event.key];
    if (arrow) {
      event.preventDefault();
      this.stop();
      const [dx, dy] = arrow;
      const delta = event.shiftKey ? 28 : 12;
      cursor.place(
        clamp(cursor.x + dx * delta, 4, pad.clientWidth - 4),
        clamp(cursor.y + dy * delta, 4, pad.clientHeight - 4),
      );
      cursor.aim(Math.atan2(dy, dx));
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.ripple();
    }
  };

  private readonly applyMotion = (): void => {
    $('.motion-help').hidden = !motion.matches;
    this.lengthInput.disabled = motion.matches;
    this.play.hidden = motion.matches;
    if (motion.matches) this.stop();
  };

  private listen(): void {
    const { pad, sizeInput, lengthInput } = this;
    this.play.addEventListener('click', this.runLoop);
    pad.addEventListener('pointermove', this.move);
    pad.addEventListener('pointerenter', this.move);
    pad.addEventListener('pointerdown', (event) => {
      if ((event.target as Element).closest('button')) return;
      pad.setPointerCapture(event.pointerId);
      this.move(event);
      this.ripple();
    });
    pad.addEventListener('keydown', this.onKey);
    for (const input of [sizeInput, lengthInput]) {
      input.addEventListener('input', () => {
        this.stop();
        this.update();
      });
      input.addEventListener('change', this.runLoop);
    }
    $('#reset').addEventListener('click', () => {
      this.stop();
      sizeInput.value = String(DEFAULT_SIZE);
      lengthInput.value = String(DEFAULT_TRAIL);
      this.update();
      this.neutral();
    });
  }
}

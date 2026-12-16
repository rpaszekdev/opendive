/**
 * The landing page's one script. The hero and the Notes demo start at once.
 * "How it works" and the cursor lab start when they come near the screen, so
 * the first second of a visit is not spent on things nobody can see yet.
 * Then it wires what the pieces share: the keyboard and window resizes.
 */
import { Demo } from './demo';
import { drawCoil, drawMarker } from '../cursor/sketch';
import { $, cursorArt } from '../dom';
import { Hero } from './hero';
import { Lab } from './lab';
import { Stepper } from './stepper';

/** A section further down starts once it is this close to the window's edge. */
const NEAR = '100px';
/**
 * A screen reader can press a button or change a slider without scrolling to it.
 * These reach a section that is still far away, so they start it too.
 */
const EARLY = ['click', 'focusin', 'input'] as const;

/** Run `start` once: when `section` comes near the window, or is used before that. */
function whenNear(section: Element, start: () => void): void {
  let started = false;
  const run = (): void => {
    // An early click can arrive in the frame where the observer has already reported.
    if (started) return;
    started = true;
    near.disconnect();
    for (const type of EARLY) section.removeEventListener(type, run, true);
    start();
  };
  const near = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) run();
    },
    { rootMargin: `${NEAR} 0px` },
  );
  near.observe(section);
  // In the capture phase: the section's own listeners then exist before the event gets to them.
  for (const type of EARLY) section.addEventListener(type, run, true);
}

const art = cursorArt();
// The hero's static ink: the stroke under "thought." and the loop behind the resting cursor.
drawMarker($<HTMLCanvasElement>('.marker canvas'));
drawCoil($<HTMLCanvasElement>('.loose'));
const hero = new Hero($('.opening'), $('#dock'), art);
const demo = new Demo(hero);
// Set when their sections come near. Until then there is nothing of theirs to stop or redraw.
let stepper: Stepper | undefined;
let lab: Lab | undefined;
whenNear($('#how'), () => (stepper = new Stepper(art)));
whenNear($('#lab'), () => (lab = new Lab(art.image)));
const { body } = document;

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    hero.dropDrag();
    demo.escape();
    lab?.stop();
    return;
  }
  if (event.key === 'Control') body.classList.add('ctrl-down');
  if (event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey && event.code === 'Space') {
    event.preventDefault();
    if (event.repeat) return;
    body.classList.add('ctrl-down', 'space-down');
    demo.shortcut();
  }
});
document.addEventListener('keyup', (event) => {
  if (event.key === 'Control') body.classList.remove('ctrl-down');
  if (event.code === 'Space') body.classList.remove('space-down');
});
window.addEventListener('blur', () => body.classList.remove('ctrl-down', 'space-down'));
document.addEventListener('pointerdown', (event) => demo.pressedOutside(event.target as Element));

// Positions are measured in pixels, so a new width means measuring again.
let width = window.innerWidth;
window.addEventListener('resize', () => {
  if (width === window.innerWidth) return;
  width = window.innerWidth;
  hero.dropDrag();
  demo.end(true);
  lab?.stop();
  lab?.neutral();
  stepper?.refresh();
  demo.notes.resetLayout();
});

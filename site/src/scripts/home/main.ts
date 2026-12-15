/**
 * The landing page's one script. It builds the pieces in the order the page
 * shows them, then wires what they share: the keyboard and window resizes.
 */
import { Demo } from './demo';
import { drawCoil, drawMarker } from '../cursor/sketch';
import { $, cursorArt } from '../dom';
import { Hero } from './hero';
import { Lab } from './lab';
import { Stepper } from './stepper';

const art = cursorArt();
// The hero's static ink: the stroke under "thought." and the loop behind the resting cursor.
drawMarker($<HTMLCanvasElement>('.marker canvas'));
drawCoil($<HTMLCanvasElement>('.loose'));
const hero = new Hero($('.opening'), $('#dock'), art);
const demo = new Demo(hero);
const stepper = new Stepper(art);
const lab = new Lab(art.image);
const { body } = document;

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    hero.dropDrag();
    demo.escape();
    lab.stop();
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
  lab.stop();
  lab.neutral();
  stepper.refresh();
  demo.notes.resetLayout();
});

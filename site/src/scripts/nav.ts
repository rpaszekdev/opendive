/**
 * The header's two behaviours: it shrinks to a small pill once the page is
 * scrolled, and on small screens its menu button opens and closes the links.
 * Without this script the header simply stays whole.
 */
import { iconHtml } from '../lib/icons';

/** Scrolled further than this, the header shrinks; back above the lower mark, it opens again. */
const MINI_AFTER_PX = 120;
const FULL_BEFORE_PX = 80;

const header = document.querySelector<HTMLElement>('.site-header');
const button = header?.querySelector<HTMLButtonElement>('.hamburger');

if (header) {
  // Two marks instead of one, so a page resting near the line does not flicker.
  const sync = (): void => {
    const mini = header.classList.contains('is-mini');
    if (!mini && window.scrollY > MINI_AFTER_PX) header.classList.add('is-mini');
    else if (mini && window.scrollY < FULL_BEFORE_PX) header.classList.remove('is-mini');
  };
  window.addEventListener('scroll', sync, { passive: true });
  // The page can open already scrolled (a reload, a link to a section). Looking
  // after the first frame is free; looking right now would make the browser lay
  // out the rest of the page before it has drawn anything.
  requestAnimationFrame(sync);
}

if (header && button) {
  const nav = header.querySelector<HTMLElement>('.site-nav');
  const isOpen = () => header.classList.contains('open');
  const toggle = (show: boolean): void => {
    if (show === isOpen()) return;
    header.classList.toggle('open', show);
    button.setAttribute('aria-expanded', String(show));
    button.innerHTML = iconHtml(show ? 'X' : 'Menu');
  };
  button.addEventListener('click', () => {
    toggle(!isOpen());
    // The links come before this button in the page, so Tab from here would skip them.
    if (isOpen()) nav?.querySelector('a')?.focus();
  });
  // The button's own click swaps its icon, which takes the clicked <svg> out of
  // the page. The event's path was fixed before that, so it still knows.
  document.addEventListener('click', (event) => {
    if (!event.composedPath().includes(button)) toggle(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !isOpen()) return;
    // Closing hides the links. If one of them had focus, the button takes it back.
    const hadFocus = nav?.contains(document.activeElement);
    toggle(false);
    if (hadFocus) button.focus();
  });
  let width = window.innerWidth;
  window.addEventListener('resize', () => {
    if (width === window.innerWidth) return;
    width = window.innerWidth;
    toggle(false);
  });
}

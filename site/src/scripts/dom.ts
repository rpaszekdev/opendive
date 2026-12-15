/** DOM helpers shared by the page scripts. */
import { iconHtml, type IconName } from '../lib/icons';

/** The one element a selector must match. A missing hook is a build mistake, so fail loudly. */
export function $<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Missing element: ${selector}`);
  return element;
}

export const $$ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T[] =>
  Array.from(root.querySelectorAll<T>(selector));

export const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
export const compact = window.matchMedia('(max-width: 720px)');

/** Swap the icon inside a button. */
export function setIcon(element: Element, name: IconName): void {
  element.innerHTML = iconHtml(name);
}

/** URLs of the cursor artwork: the mascot, and the mini one it becomes during a task. */
export interface CursorArt {
  readonly image: string;
  readonly taskImage: string;
}

/** The cursor artwork, named in <head> by Artwork.astro. */
export function cursorArt(): CursorArt {
  const link = $<HTMLLinkElement>('link[data-cursor]');
  return { image: link.href, taskImage: link.dataset.task || link.href };
}

export const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

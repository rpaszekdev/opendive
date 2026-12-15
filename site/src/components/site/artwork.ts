/**
 * The artwork every page uses: the painted sky and the yellow cursor (the
 * mascot, and the mini one it becomes during a task). Astro makes the sized WebP files at build time; the sky's full-size
 * original is served untouched.
 */
import { getImage } from 'astro:assets';
import miniSource from '../../assets/cursor-mini.png';
import cursorSource from '../../assets/cursor.png';
import skySource from '../../assets/sky.webp';
import skyFullUrl from '../../assets/sky.webp?url';

/** Up to this width the sky is a short band behind the headline, so a smaller file is enough. */
export const SKY_SMALL_MAX_WIDTH = 720;

const SKY_SMALL = { width: 1000, quality: 78 } as const;
/** The hero shows the cursor at up to 124 px, doubled for retina screens. */
const CURSOR = { width: 256, quality: 92 } as const;
/** The task cursor is 24 px wide; 96 px keeps it sharp on retina screens and zoomed pages. */
const MINI = { width: 96, quality: 92 } as const;
/** The header shows the mark at 31 px; 96 px keeps it sharp at 3x. */
const MARK = { width: 96, quality: 90 } as const;

export const skyFull = skyFullUrl;

export async function skySmall(): Promise<string> {
  return (await getImage({ src: skySource, format: 'webp', ...SKY_SMALL })).src;
}

export async function cursorSprite(): Promise<string> {
  return (await getImage({ src: cursorSource, format: 'webp', ...CURSOR })).src;
}

export async function miniCursorSprite(): Promise<string> {
  return (await getImage({ src: miniSource, format: 'webp', ...MINI })).src;
}

export async function brandMark(): Promise<string> {
  return (await getImage({ src: cursorSource, format: 'webp', ...MARK })).src;
}

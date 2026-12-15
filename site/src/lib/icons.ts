/**
 * Icons come from one SVG sprite, public/icons.svg. The same markup is used
 * by Icon.astro at build time and by the page scripts when a button changes.
 */
export const ICONS_URL = '/icons.svg';

/** The symbols the site uses. tests/unit/icons.test.ts checks each one is in the sprite. */
export const ICON_NAMES = [
  'AudioLines',
  'Check',
  'ChevronRight',
  'CircleCheck',
  'CodeXml',
  'CornerDownLeft',
  'Download',
  'Ellipsis',
  'File',
  'FileDown',
  'FileText',
  'Folder',
  'Highlighter',
  'ListChecks',
  'Menu',
  'PanelLeft',
  'PencilLine',
  'Pin',
  'Play',
  'Plus',
  'Server',
  'Share',
  'ShieldCheck',
  'Square',
  'X',
] as const;

export type IconName = (typeof ICON_NAMES)[number];

/** `<svg class="icon play">`: the lower-cased name is a styling hook. */
export function iconHtml(name: IconName, extraClass = ''): string {
  const classes = ['icon', name.toLowerCase(), extraClass].filter(Boolean).join(' ');
  return `<svg class="${classes}" aria-hidden="true"><use href="${ICONS_URL}#i-${name}"></use></svg>`;
}

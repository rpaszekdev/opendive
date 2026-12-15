import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ICON_NAMES, ICONS_URL, iconHtml } from '../../src/lib/icons';

const sprite = readFileSync(fileURLToPath(new URL(`../../public${ICONS_URL}`, import.meta.url)), 'utf8');
const symbols = new Set([...sprite.matchAll(/<symbol id="i-([A-Za-z0-9]+)"/g)].map((match) => match[1]));

describe('icons', () => {
  it('uses only symbols the sprite has', () => {
    for (const name of ICON_NAMES) {
      expect(symbols.has(name), `public/icons.svg has no #i-${name}`).toBe(true);
    }
  });

  it('builds the markup the stylesheet expects', () => {
    expect(iconHtml('Play')).toBe(
      '<svg class="icon play" aria-hidden="true"><use href="/icons.svg#i-Play"></use></svg>',
    );
    expect(iconHtml('CodeXml', 'big')).toContain('class="icon codexml big"');
  });
});

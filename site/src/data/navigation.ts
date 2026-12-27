import { ACCOUNT_PATH, DOWNLOAD_PATH, LICENSE_NAME, LICENSE_URL, PRICING_PATH, REPO_URL, UPSTREAM } from '../config';
import { CLUSTERS } from './clusters';

export interface NavLink {
  readonly label: string;
  readonly href: string;
  readonly external?: boolean;
}

/**
 * Links in the header. The "/#…" ones are sections of the landing page; on the
 * landing page itself the browser treats them as in-page jumps.
 * The "Get OpenDive" button is rendered separately.
 */
export const MAIN_NAV: readonly NavLink[] = [
  { label: 'How it works', href: '/#how' },
  { label: 'Pricing', href: PRICING_PATH },
  { label: 'Open source', href: '/#open-source' },
  { label: 'FAQ', href: '/#faq' },
  { label: 'Compare', href: '/compare/' },
  { label: 'Guides', href: '/guides/' },
];

/** Every content hub. */
export const HUB_LINKS: readonly NavLink[] = CLUSTERS.map((cluster) => ({
  label: cluster.label,
  href: `/${cluster.id}/`,
}));

/** The footer row: every hub, then the project links. */
export const FOOTER_LINKS: readonly NavLink[] = [
  ...HUB_LINKS,
  { label: 'Install', href: DOWNLOAD_PATH },
  { label: 'Pricing', href: PRICING_PATH },
  { label: 'Account', href: ACCOUNT_PATH },
  { label: 'GitHub', href: REPO_URL, external: true },
  { label: `${LICENSE_NAME} license`, href: LICENSE_URL, external: true },
  { label: `Built on ${UPSTREAM.name}`, href: UPSTREAM.url, external: true },
];

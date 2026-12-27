/**
 * Single source of truth for names and URLs.
 *
 * The app is still called Freefall in code (bundle, CLI, make targets).
 * When the code is renamed, change the CODE_* values here and nowhere else.
 */

/** Product name shown everywhere on the site. */
export const APP_NAME = 'OpenDive';

/** Final, deployed origin. No trailing slash. */
export const SITE_URL = 'https://opendive.sh';

/** GitHub repository. No trailing slash. */
export const REPO_URL = 'https://github.com/rpaszekdev/opendive';

/** Push-to-talk shortcut, as shown in the app. */
export const SHORTCUT = '⌃Space';

/** Spoken form of the shortcut, for screen readers and plain-text files. */
export const SHORTCUT_SPOKEN = 'Control and Space';

export const TAGLINE = 'Talk or type. It clicks.';

/** Default meta description (≤ 155 characters). */
export const SITE_DESCRIPTION =
  'OpenDive is a free, open-source voice and screen agent for macOS. Hold ⌃Space and talk, or type. It sees your screen and clicks, types and scrolls.';

export const LICENSE_NAME = 'MIT';
export const REPO_BRANCH = 'main';
export const LICENSE_URL = `${REPO_URL}/blob/${REPO_BRANCH}/LICENSE`;
export const README_URL = `${REPO_URL}#readme`;
export const ISSUES_URL = `${REPO_URL}/issues`;

/** The project OpenDive is forked from. Credited in the footer. */
export const UPSTREAM = {
  name: 'Freefall',
  url: 'https://github.com/walidboulanouar/freefall',
  license: 'MIT',
} as const;

/** Oldest supported macOS, as the README states it. */
export const MIN_MACOS = 'macOS 14';

/** The paid plan: what it costs, and the page with the licence key. */
export const PRICING_PATH = '/pricing/';
export const ACCOUNT_PATH = '/account/';

/** The on-site install page. */
export const DOWNLOAD_PATH = '/download/';

/**
 * The primary button. There is no downloadable build yet, so it leads to the
 * install section of the README. When a release exists, change these two
 * values (for example 'Download for macOS' and the release URL).
 */
export const CTA_LABEL = 'Get OpenDive';
export const CTA_HREF = `${REPO_URL}#try-it-in-60-seconds`;

/** Default social image, 1200×630. */
export const OG_IMAGE_PATH = '/og.png';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

/** The sky at the top of the page; browsers tint their toolbar with it. Also in public/site.webmanifest. */
export const THEME_COLOR = '#b8e3fb';
/** The paper colour (--back in src/styles/global.css). Also in public/site.webmanifest. */
export const PAGE_COLOR = '#fcfcf9';

export const LOCALE = 'en';
export const OG_LOCALE = 'en_US';

/** Names that still say Freefall in code. Used by the install steps. */
export const CODE_NAME = 'Freefall';
export const CODE_CLI = 'freefall';
export const CODE_REPO_DIR = 'opendive';
export const CODE_APP_BUNDLE = `app/build/${CODE_NAME}.app`;

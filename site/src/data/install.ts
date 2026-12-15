/**
 * Install steps, taken from README.md ("Try it in 60 seconds" and
 * "The macOS app"). The code still says Freefall; see src/config.ts.
 */
import { CODE_APP_BUNDLE, CODE_REPO_DIR, MIN_MACOS, REPO_URL } from '../config';

export interface Requirement {
  readonly name: string;
  readonly detail?: string;
  readonly command?: string;
}

export interface InstallStep {
  readonly title: string;
  readonly command: string;
  readonly note: string;
}

export interface Permission {
  readonly name: string;
  readonly why: string;
}

export const REQUIREMENTS: readonly Requirement[] = [
  { name: `${MIN_MACOS} or later` },
  { name: 'The Command Line Tools', detail: 'Xcode is not needed.', command: 'xcode-select --install' },
  { name: 'Python 3.11 or later, or uv' },
];

export const INSTALL_STEPS: readonly InstallStep[] = [
  {
    title: 'Get the code',
    command: `git clone ${REPO_URL} && cd ${CODE_REPO_DIR}`,
    note: 'Everything stays inside this folder.',
  },
  {
    title: 'Build the app',
    command: 'make app',
    note: 'One command builds the Python brain in .venv and the Mac app.',
  },
  {
    title: 'Open it',
    command: `open ${CODE_APP_BUNDLE}`,
    note: 'The app starts its own brain and walks you through setup.',
  },
];

export const TERMINAL_COMMANDS: readonly InstallStep[] = [
  {
    title: 'Scripted dry run',
    command: 'make demo',
    note: 'A safe dry run in the terminal with the scripted demo model. No key needed.',
  },
  {
    title: 'Check your setup',
    command: 'make doctor',
    note: 'Says what is missing and how to fix it, in plain words.',
  },
];

export const PERMISSIONS: readonly Permission[] = [
  { name: 'Screen Recording', why: 'Frames for the model.' },
  {
    name: 'Accessibility',
    why: 'Pressing buttons, focusing fields and inserting text, and noticing when you touch the mouse or keyboard.',
  },
  { name: 'Microphone', why: 'Push to talk. It is open only while you hold the shortcut.' },
  { name: 'Input Monitoring', why: 'Only if macOS refuses the listen-only input tap without it.' },
];

export const STABLE_BUILD_COMMAND = 'make app-stable';

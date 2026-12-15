/** "How it works": the three steps. The Astro section and the page script both read this. */
export interface Step {
  /** The step button. */
  readonly tab: string;
  readonly title: string;
  readonly body: string;
  /** The handwritten line in the picture. */
  readonly note: string;
}

export const STEPS: readonly Step[] = [
  {
    tab: 'Speak or type',
    title: 'Press Control + Space',
    body: 'Press the shortcut or tap the keys here. Type a request or play the voice example.',
    note: 'How do I save this as a PDF?',
  },
  {
    tab: 'Watch it work',
    title: 'Follow the cursor',
    body: 'OpenDive opens the menu and points to the PDF option. You can follow each move as it happens.',
    note: 'There’s the export menu.',
  },
  {
    tab: 'Take control',
    title: 'Choose who clicks',
    body: 'Ask “Where’s the PDF option?” for a hint or say “Check the next task” to let OpenDive click. Press Escape to stop.',
    note: 'Right here!',
  },
];

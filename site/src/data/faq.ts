import { APP_NAME, CTA_HREF, LICENSE_NAME, MIN_MACOS, SHORTCUT, UPSTREAM } from '../config';
import type { FaqItem } from '../lib/page-schema';
import { PRICE_LINE } from './product';

export interface HomeFaqItem extends FaqItem {
  /** The answer with its links, for the page. `a` is the same text without tags, for JSON-LD. */
  readonly html?: string;
}

/** The landing page's "Good to know." The FAQPage schema is built from this list. */
export const HOME_FAQ: readonly HomeFaqItem[] = [
  {
    q: `What is ${APP_NAME}?`,
    a: `${APP_NAME} is a free, open-source (${LICENSE_NAME}) voice and screen agent for ${MIN_MACOS}+. Hold ${SHORTCUT} and talk, or type; it sees your screen and clicks, types and scrolls for you, or in Guide mode points and circles to show you how.`,
  },
  {
    q: 'Can this demo see my screen?',
    a: 'No. It only works inside the sample Notes window. The waveform button plays a sample request. It doesn’t turn on your microphone or look at your desktop.',
  },
  {
    q: 'What can I try here?',
    a: 'Type “Where’s the PDF option?”, “Check the next task” or “Circle a task”. Press Escape to stop. You can also drag the yellow cursor at the top or try a different trail length in the cursor lab.',
    html: 'Type “Where’s the PDF option?”, “Check the next task” or “Circle a task”. Press Escape to stop. You can also drag the yellow cursor at the top or try a different trail length in the <a href="#lab">cursor lab</a>.',
  },
  {
    q: 'How do I install it?',
    a: 'Build it from source on GitHub today; the README has the steps. A signed download is on the way.',
    html: `Build it from source on <a href="${CTA_HREF}" rel="noopener">GitHub</a> today; the README has the steps. A signed download is on the way.`,
  },
];

/** Questions for the install page. Answers follow README.md. */
export const INSTALL_FAQ: readonly FaqItem[] = [
  {
    q: `Is ${APP_NAME} free?`,
    a: `Yes. ${APP_NAME} is open source under the ${LICENSE_NAME} license. ${PRICE_LINE}`,
  },
  {
    q: 'Do I need an API key?',
    a: 'Not to try it. The Demo model is scripted and runs offline, and a local model through Ollama needs no key. For real work, one OpenRouter key gives you most models, and OpenAI, Anthropic and Gemini keys work directly. You can also use your ChatGPT plan through the Codex CLI, with no API key.',
  },
  {
    q: 'Which models does it work with?',
    a: 'OpenAI, Anthropic, Google Gemini, OpenRouter, local models through Ollama, LM Studio or vLLM, and any OpenAI-compatible server. One provider string picks the model.',
  },
  {
    q: 'Will it take over my mouse?',
    a: 'Only in Drive mode, which you have to allow in Settings. Dry-run posts nothing, Background acts in your apps while your pointer stays put, and Guide only points and draws. Esc twice stops everything in every mode.',
  },
  {
    q: 'What leaves my Mac?',
    a: `Your screen while ${APP_NAME} runs (or one app's windows in Private mode), your voice while you hold ${SHORTCUT}, and the text of the app you are using, sent to the model provider you picked. There is no telemetry. Pick a local model if nothing should leave the machine.`,
  },
  {
    q: 'How do I stop it?',
    a: 'Press Esc twice within one second. That stops everything in every mode and releases any held keys. In Drive and Dry-run modes, moving the mouse or typing also stops it.',
  },
  {
    q: 'Does it work on Windows or Linux?',
    a: `Not yet. ${APP_NAME} needs ${MIN_MACOS} or later.`,
  },
  {
    q: `How is ${APP_NAME} related to ${UPSTREAM.name}?`,
    a: `${APP_NAME} is a fork of ${UPSTREAM.name}, an ${UPSTREAM.license}-licensed project. Parts of the code, such as the app bundle and the command line, still use the ${UPSTREAM.name} name.`,
  },
];

/**
 * Product facts used across the site. Every item is backed by README.md;
 * change them here when the README changes.
 */

/** The price line, word for word. */
export const PRICE_LINE =
  'Free app. You pay only your model provider, or nothing with a local model (Ollama, LM Studio).';

/** OpenDive Plus. The key server holds the real limits: supabase/migrations (cap_micro). */
export const PLUS = { price: '$3.99', requests: 300, freeRequests: 20 } as const;

export interface Mode {
  readonly id: string;
  readonly name: string;
  readonly summary: string;
}

/** README: "Four modes." */
export const MODES: readonly Mode[] = [
  { id: 'dry-run', name: 'Dry-run', summary: 'Shows what it would do and clicks nothing.' },
  {
    id: 'background',
    name: 'Background',
    summary: 'Acts inside the app it is working on. Your pointer stays put.',
  },
  {
    id: 'drive',
    name: 'Drive',
    summary: 'Uses the real mouse and keyboard. Move the mouse to take over.',
  },
  {
    id: 'guide',
    name: 'Guide',
    summary: 'Explains, points with its cursor, circles and draws arrows. Never clicks.',
  },
];

export interface Provider {
  readonly name: string;
  /** Prefixes of the `vendor:model` string, as the README's "Use any model" table lists them. */
  readonly strings: readonly string[];
  /** True when the model can run on your own machine. */
  readonly local: boolean;
  /** True when no API key is involved. */
  readonly keyless: boolean;
}

/** One entry per row of the README's "Use any model" table. */
export const PROVIDERS: readonly Provider[] = [
  { name: 'OpenAI', strings: ['openai', 'openai-realtime'], local: false, keyless: false },
  { name: 'Anthropic', strings: ['anthropic'], local: false, keyless: false },
  {
    name: 'Google Gemini',
    strings: ['gemini', 'gemini-live', 'gemini-computer-use'],
    local: false,
    keyless: false,
  },
  { name: 'OpenRouter', strings: ['openrouter'], local: false, keyless: false },
  { name: 'Ollama', strings: ['ollama'], local: true, keyless: true },
  { name: 'LM Studio', strings: ['lmstudio'], local: true, keyless: true },
  { name: 'vLLM', strings: ['vllm'], local: true, keyless: true },
  {
    name: 'OpenAI-compatible servers',
    strings: ['openai-compatible'],
    local: true,
    keyless: true,
  },
  {
    name: 'ChatGPT plan (Codex CLI, no API key)',
    strings: ['chatgpt'],
    local: false,
    keyless: true,
  },
];

export const STOP_LINE = 'Esc twice stops everything.';

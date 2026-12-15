/**
 * The six content clusters. Each one is a folder in src/content/,
 * a hub page at /<id>/ and article pages at /<id>/<slug>/.
 */
export interface Cluster {
  /** Folder name, collection name and first URL segment. */
  readonly id: string;
  /** Short name for navigation, breadcrumbs and llms.txt. */
  readonly label: string;
  /** Hub page <title>, ≤ 60 characters. */
  readonly title: string;
  /** Hub page meta description, ≤ 155 characters. */
  readonly description: string;
  /** Hub page heading. */
  readonly heading: string;
  /** One or two sentences under the hub heading. */
  readonly intro: string;
}

export const CLUSTERS = [
  {
    id: 'compare',
    label: 'Compare',
    title: 'OpenDive compared with other screen agents',
    description:
      'Side-by-side comparisons of OpenDive and other voice and screen agents: open source, models, platforms and price, with sources.',
    heading: 'OpenDive compared',
    intro:
      'One page per product. Each starts with a short answer, then a table you can check against the sources.',
  },
  {
    id: 'alternatives',
    label: 'Alternatives',
    title: 'Open-source alternatives to closed screen agents',
    description:
      'Looking for an alternative to a closed voice or screen agent? See where OpenDive fits: free, MIT-licensed, macOS, any model.',
    heading: 'Alternatives',
    intro:
      'If a product is closed, tied to one model or priced per month, these pages show what you get with OpenDive instead.',
  },
  {
    id: 'use-cases',
    label: 'Use cases',
    title: 'What you can do with OpenDive on a Mac',
    description:
      'Practical things to ask OpenDive in the apps you already use: what to say, which mode to pick and what it does on screen.',
    heading: 'Use cases',
    intro: 'What to say, which mode to pick and what happens on screen, app by app.',
  },
  {
    id: 'guides',
    label: 'Guides',
    title: 'OpenDive guides: install, set up and use it',
    description:
      'Step-by-step guides for OpenDive on macOS: install it, grant permissions, pick a model, use the four modes and stay safe.',
    heading: 'Guides',
    intro: 'Short, step-by-step instructions. Each guide starts with the answer.',
  },
  {
    id: 'models',
    label: 'Models',
    title: 'Models and providers that work with OpenDive',
    description:
      'How to run OpenDive with OpenAI, Anthropic, Gemini, OpenRouter or a local model through Ollama, LM Studio or vLLM.',
    heading: 'Models',
    intro: 'One provider string picks the model. These pages show the exact string and what you need for each.',
  },
  {
    id: 'for',
    label: 'Who it’s for',
    title: 'Who OpenDive is for',
    description:
      'How different people use OpenDive on a Mac: developers, people who care about privacy, and anyone who would rather talk than click.',
    heading: 'Who it is for',
    intro: 'The same app, seen from the work you do.',
  },
] as const satisfies readonly Cluster[];

export type ClusterId = (typeof CLUSTERS)[number]['id'];

export const CLUSTER_IDS = CLUSTERS.map((cluster) => cluster.id) as readonly ClusterId[];

export function isClusterId(value: string): value is ClusterId {
  return (CLUSTER_IDS as readonly string[]).includes(value);
}

export function getCluster(id: ClusterId): Cluster {
  const cluster = CLUSTERS.find((candidate) => candidate.id === id);
  if (!cluster) {
    throw new Error(`Unknown cluster "${id}". Known clusters: ${CLUSTER_IDS.join(', ')}.`);
  }
  return cluster;
}

# Recipe: Try it: one browser task in Claude in Chrome and OpenDive

## Say or type

```
Open the pricing page of this site and tell me the cheapest plan.
```

## Mode

Dry-run, then Background.

## What happens

1. In OpenDive, set the model to a Claude model (anthropic:<model>, with your API key) and run the request in Dry-run.
2. Switch to Background and run it again; the pointer stays put.
3. Run the same request in Claude in Chrome's side panel, in Chrome.
4. Compare steps, interruptions and what each asked before acting.

## Tips and limits

Claude in Chrome only works in Chrome; OpenDive also works in native apps, so try one task outside the browser too. We do not publish a speed or cost comparison; note your own provider charges. Esc twice stops OpenDive at any time, and touching the mouse or keyboard pauses it. The app and CLI are still named Freefall in this build.

Before the first run: build the app with `make app`, open it, and grant Screen Recording, Accessibility and Microphone when onboarding asks. Pick a model there, or pick Demo to try it with no key and no network. The first run is a dry run that clicks nothing. Screen frames go to the model you pick; a local model through Ollama or LM Studio keeps them on your Mac. Sending, deleting, paying and entering credentials always ask first, and password field values are never read. Try each request once in Dry-run before you let it act, and use test data rather than your real files.

Full guide: https://opendive.sh/compare/skydive-vs-claude-computer-use/

## Related recipes

- [opendive-vs-openai-skydive](./opendive-vs-openai-skydive.md)
- [opendive-vs-freefall](./opendive-vs-freefall.md)
- [best-ai-agents-for-mac](./best-ai-agents-for-mac.md)

# Recipe: Try it: Claude as OpenDive's brain

## Say or type

```
Open Safari and find the Anthropic pricing page.
```

## Mode

Dry-run, then Background.

## What happens

1. Set ANTHROPIC_API_KEY.
2. Run with --provider anthropic:<model> in dry-run.
3. Switch to Background in the app.
4. Run the same in Claude in Chrome and compare.

## Tips and limits

Anthropic bills API use separately from Claude plans. Check the usage dashboard rather than guessing a cost. Esc twice stops OpenDive at any time, and touching the mouse or keyboard pauses it. The app and CLI are still named Freefall in this build.

Before the first run: build the app with `make app`, open it, and grant Screen Recording, Accessibility and Microphone when onboarding asks. Pick a model there, or pick Demo to try it with no key and no network. The first run is a dry run that clicks nothing. Screen frames go to the model you pick; a local model through Ollama or LM Studio keeps them on your Mac. Sending, deleting, paying and entering credentials always ask first, and password field values are never read. Try each request once in Dry-run before you let it act, and use test data rather than your real files.

Full guide: https://opendive.sh/compare/opendive-vs-claude-computer-use/

## Related recipes

- [opendive-vs-openai-skydive](./opendive-vs-openai-skydive.md)
- [opendive-vs-freefall](./opendive-vs-freefall.md)
- [skydive-vs-claude-computer-use](./skydive-vs-claude-computer-use.md)

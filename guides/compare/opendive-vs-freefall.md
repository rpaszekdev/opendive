# Recipe: Try it: the same request in OpenDive and Freefall

## Say or type

```
Open Safari and search for the Freefall repository on GitHub.
How do I change the model in this app? Show me where.
```

## Mode

Dry-run, then Guide for the second request.

## What happens

1. Run the first request in OpenDive's Dry-run mode and note the commands it plans.
2. Run it in Freefall with the same model string.
3. Ask the second request in Guide mode in each: both should point or circle and never click.
4. Compare the results; expect them to match, since the engine is shared.

## Tips and limits

The app and CLI are still named Freefall in this build, so you may not tell them apart by name. Check the version and git remote to know which you are running. Differences today are the project around the code, not features. Esc twice stops OpenDive at any time, and touching the mouse or keyboard pauses it. The app and CLI are still named Freefall in this build.

Before the first run: build the app with `make app`, open it, and grant Screen Recording, Accessibility and Microphone when onboarding asks. Pick a model there, or pick Demo to try it with no key and no network. The first run is a dry run that clicks nothing. Screen frames go to the model you pick; a local model through Ollama or LM Studio keeps them on your Mac. Sending, deleting, paying and entering credentials always ask first, and password field values are never read. Try each request once in Dry-run before you let it act, and use test data rather than your real files.

Full guide: https://opendive.sh/compare/opendive-vs-freefall/

## Related recipes

- [opendive-vs-openai-skydive](./opendive-vs-openai-skydive.md)
- [skydive-vs-claude-computer-use](./skydive-vs-claude-computer-use.md)
- [best-ai-agents-for-mac](./best-ai-agents-for-mac.md)

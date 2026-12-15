# Recipe: Try it: a voice task in Voice Control and OpenDive

## Say or type

```
Open Safari, search for the weather in Berlin and read me the first result.
```

## Mode

Dry-run, then Background.

## What happens

1. Hold Control-Space in OpenDive and say the request.
2. Watch the plan in Dry-run, then run it in Background.
3. Do the same with macOS Voice Control by saying each command in turn.
4. Note how many separate commands the second took.

## Tips and limits

Voice Control needs no model and no network permission setup from you; OpenDive needs Screen Recording, Accessibility and Microphone permissions and a model. Both can be started and stopped by voice or hotkey; Esc twice stops OpenDive. Esc twice stops OpenDive at any time, and touching the mouse or keyboard pauses it. The app and CLI are still named Freefall in this build.

Before the first run: build the app with `make app`, open it, and grant Screen Recording, Accessibility and Microphone when onboarding asks. Pick a model there, or pick Demo to try it with no key and no network. The first run is a dry run that clicks nothing. Screen frames go to the model you pick; a local model through Ollama or LM Studio keeps them on your Mac. Sending, deleting, paying and entering credentials always ask first, and password field values are never read. Try each request once in Dry-run before you let it act, and use test data rather than your real files.

Full guide: https://opendive.sh/compare/best-ai-voice-control-apps-mac/

## Related recipes

- [opendive-vs-openai-skydive](./opendive-vs-openai-skydive.md)
- [opendive-vs-freefall](./opendive-vs-freefall.md)
- [skydive-vs-claude-computer-use](./skydive-vs-claude-computer-use.md)

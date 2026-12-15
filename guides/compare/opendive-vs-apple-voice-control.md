# Recipe: Try it: Voice Control for clicks, OpenDive for multi-step

## Say or type

```
Scroll down.
Find the latest invoice in Mail and attach it to a new message.
```

## Mode

Background.

## What happens

1. Turn on Voice Control in System Settings and say a simple command such as clicking a named button.
2. Hold Control-Space in OpenDive and say the multi-step request.
3. Watch the plan; confirm when it asks before anything is sent.
4. Use each for what it handles best.

## Tips and limits

OpenDive has instant commands (scroll, next tab, zoom, press, open, again) that need no model, which feel like Voice Control. Test the two together on a real task before relying on the combination. Esc twice stops OpenDive at any time, and touching the mouse or keyboard pauses it. The app and CLI are still named Freefall in this build.

Before the first run: build the app with `make app`, open it, and grant Screen Recording, Accessibility and Microphone when onboarding asks. Pick a model there, or pick Demo to try it with no key and no network. The first run is a dry run that clicks nothing. Screen frames go to the model you pick; a local model through Ollama or LM Studio keeps them on your Mac. Sending, deleting, paying and entering credentials always ask first, and password field values are never read. Try each request once in Dry-run before you let it act, and use test data rather than your real files.

Full guide: https://opendive.sh/compare/opendive-vs-apple-voice-control/

## Related recipes

- [opendive-vs-openai-skydive](./opendive-vs-openai-skydive.md)
- [opendive-vs-freefall](./opendive-vs-freefall.md)
- [skydive-vs-claude-computer-use](./skydive-vs-claude-computer-use.md)

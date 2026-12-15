# Recipe: Try it: instant grammar versus a planned task

## Say or type

```
scroll down
again
Open Notes and write a three-item to-do list.
```

## Mode

Background.

## What happens

1. Say scroll down, then again, in OpenDive. These run with no model call.
2. Say the Notes request, which goes to the planner model.
3. Do the first two in Talon with its commands for comparison.
4. Note which parts you would rather say as commands and which as goals.

## Tips and limits

Talon works on macOS, Windows and Linux (X11) and has eye tracking; OpenDive is macOS only. We have not measured learning time for either. Esc twice stops OpenDive at any time, and touching the mouse or keyboard pauses it. The app and CLI are still named Freefall in this build.

Before the first run: build the app with `make app`, open it, and grant Screen Recording, Accessibility and Microphone when onboarding asks. Pick a model there, or pick Demo to try it with no key and no network. The first run is a dry run that clicks nothing. Screen frames go to the model you pick; a local model through Ollama or LM Studio keeps them on your Mac. Sending, deleting, paying and entering credentials always ask first, and password field values are never read. Try each request once in Dry-run before you let it act, and use test data rather than your real files.

Full guide: https://opendive.sh/compare/opendive-vs-talon-voice/

## Related recipes

- [opendive-vs-openai-skydive](./opendive-vs-openai-skydive.md)
- [opendive-vs-freefall](./opendive-vs-freefall.md)
- [skydive-vs-claude-computer-use](./skydive-vs-claude-computer-use.md)

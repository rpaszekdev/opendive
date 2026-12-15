# Recipe: Try it: LM Studio as OpenDive's brain

## Say or type

```
freefall run --dry-run --text "open Safari" --provider lmstudio:<model>
```

## Mode

Dry-run.

## What happens

1. Load a vision-capable model in LM Studio and start its server.
2. Run the command with the lmstudio: provider.
3. Compare the plan with another provider.
4. Keep Agent S, Open Interpreter or UI-TARS for a similar side-by-side.

## Tips and limits

Which local models work well is not verified here. UI-TARS Desktop is archived. Esc twice stops OpenDive at any time, and touching the mouse or keyboard pauses it. The app and CLI are still named Freefall in this build.

Before the first run: build the app with `make app`, open it, and grant Screen Recording, Accessibility and Microphone when onboarding asks. Pick a model there, or pick Demo to try it with no key and no network. The first run is a dry run that clicks nothing. Screen frames go to the model you pick; a local model through Ollama or LM Studio keeps them on your Mac. Sending, deleting, paying and entering credentials always ask first, and password field values are never read. Try each request once in Dry-run before you let it act, and use test data rather than your real files.

Full guide: https://opendive.sh/compare/open-interpreter-vs-ui-tars-vs-simular/

## Related recipes

- [opendive-vs-openai-skydive](./opendive-vs-openai-skydive.md)
- [opendive-vs-freefall](./opendive-vs-freefall.md)
- [skydive-vs-claude-computer-use](./skydive-vs-claude-computer-use.md)

# Recipe: Try it: clone and run an open-source agent

## Say or type

```
freefall doctor
freefall run --dry-run --text "open Safari" --provider ollama:<model>
```

## Mode

Dry-run.

## What happens

1. Pick a repository from the page and read its README before cloning.
2. For OpenDive: clone it, run make app, then make doctor to see what is missing.
3. Run one dry run on your own screen with a local model to confirm it plans sensible steps.
4. Check the repository's last commit and whether it is archived before building on it.

## Tips and limits

Stars show attention, not quality. UI-TARS Desktop and Bytebot are archived. Give an agent only the permissions it needs, and read its data-handling section first. Esc twice stops OpenDive at any time, and touching the mouse or keyboard pauses it. The app and CLI are still named Freefall in this build.

Before the first run: build the app with `make app`, open it, and grant Screen Recording, Accessibility and Microphone when onboarding asks. Pick a model there, or pick Demo to try it with no key and no network. The first run is a dry run that clicks nothing. Screen frames go to the model you pick; a local model through Ollama or LM Studio keeps them on your Mac. Sending, deleting, paying and entering credentials always ask first, and password field values are never read. Try each request once in Dry-run before you let it act, and use test data rather than your real files.

Full guide: https://opendive.sh/compare/best-open-source-computer-use-agents/

## Related recipes

- [opendive-vs-openai-skydive](./opendive-vs-openai-skydive.md)
- [opendive-vs-freefall](./opendive-vs-freefall.md)
- [skydive-vs-claude-computer-use](./skydive-vs-claude-computer-use.md)

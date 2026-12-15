# Recipe: Try it: one task across the Mac agents

## Say or type

```
Open Notes, create a new note called Shopping and type milk, eggs, bread.
```

## Mode

Dry-run, then Background.

## What happens

1. Pick the agents you want to test from the page: OpenDive plus one or two others.
2. Give each the same request from the same starting screen.
3. Record whether it finished, how many times it asked you something, and whether it needed your help.
4. Repeat with a second task that crosses two apps.

## Tips and limits

Keep the task small and reversible. Browser-only agents such as Claude in Chrome cannot do this one; that is the point of the test. Local models in OpenDive trade speed and reliability for zero model cost. Esc twice stops OpenDive at any time, and touching the mouse or keyboard pauses it. The app and CLI are still named Freefall in this build.

Before the first run: build the app with `make app`, open it, and grant Screen Recording, Accessibility and Microphone when onboarding asks. Pick a model there, or pick Demo to try it with no key and no network. The first run is a dry run that clicks nothing. Screen frames go to the model you pick; a local model through Ollama or LM Studio keeps them on your Mac. Sending, deleting, paying and entering credentials always ask first, and password field values are never read. Try each request once in Dry-run before you let it act, and use test data rather than your real files.

Full guide: https://opendive.sh/compare/best-ai-agents-for-mac/

## Related recipes

- [opendive-vs-openai-skydive](./opendive-vs-openai-skydive.md)
- [opendive-vs-freefall](./opendive-vs-freefall.md)
- [skydive-vs-claude-computer-use](./skydive-vs-claude-computer-use.md)

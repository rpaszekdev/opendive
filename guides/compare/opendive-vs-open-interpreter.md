# Recipe: Try it: a file rename with Open Interpreter and OpenDive

## Say or type

```
Rename all the screenshots on my Desktop to start with the date.
```

## Mode

Dry-run.

## What happens

1. Give the request to Open Interpreter and see what code it proposes.
2. Give it to OpenDive in Dry-run; it plans clicks in Finder.
3. Review each plan before running.
4. Run the one you trust on a copy of the files.

## Tips and limits

Code is quicker for scriptable jobs; the screen is the route when there is no script. Always test on copies. Esc twice stops OpenDive at any time, and touching the mouse or keyboard pauses it. The app and CLI are still named Freefall in this build.

Before the first run: build the app with `make app`, open it, and grant Screen Recording, Accessibility and Microphone when onboarding asks. Pick a model there, or pick Demo to try it with no key and no network. The first run is a dry run that clicks nothing. Screen frames go to the model you pick; a local model through Ollama or LM Studio keeps them on your Mac. Sending, deleting, paying and entering credentials always ask first, and password field values are never read. Try each request once in Dry-run before you let it act, and use test data rather than your real files.

Full guide: https://opendive.sh/compare/opendive-vs-open-interpreter/

## Related recipes

- [opendive-vs-openai-skydive](./opendive-vs-openai-skydive.md)
- [opendive-vs-freefall](./opendive-vs-freefall.md)
- [skydive-vs-claude-computer-use](./skydive-vs-claude-computer-use.md)

# Recipe: Try it: draft an email in OpenDive and OpenAI Skydive

## Say or type

```
Open Mail, start a new message to me, and write a two-line thank-you note. Do not send it.
```

## Mode

Dry-run first, then Background.

## What happens

1. Hold Control-Space in OpenDive and say the request; the planner writes commands line by line.
2. In Dry-run it shows where it would click and posts nothing. Switch to Background and run it again.
3. The draft is typed in the message window. Sending is a step that asks for confirmation, so stop there.
4. Repeat in Skydive (ChatGPT desktop app, Pro or Business Premium) with the same words, and compare what each did and what it asked first.

## Tips and limits

Use the same words and the same starting window in both. Check your model provider's usage page for what OpenDive's run used; do not compare plan allowances and API charges directly. Skydive is not offered to Pro users in the EEA, UK and Switzerland. Esc twice stops OpenDive at any time, and touching the mouse or keyboard pauses it. The app and CLI are still named Freefall in this build.

Before the first run: build the app with `make app`, open it, and grant Screen Recording, Accessibility and Microphone when onboarding asks. Pick a model there, or pick Demo to try it with no key and no network. The first run is a dry run that clicks nothing. Screen frames go to the model you pick; a local model through Ollama or LM Studio keeps them on your Mac. Sending, deleting, paying and entering credentials always ask first, and password field values are never read. Try each request once in Dry-run before you let it act, and use test data rather than your real files.

Full guide: https://opendive.sh/compare/opendive-vs-openai-skydive/

## Related recipes

- [opendive-vs-freefall](./opendive-vs-freefall.md)
- [skydive-vs-claude-computer-use](./skydive-vs-claude-computer-use.md)
- [best-ai-agents-for-mac](./best-ai-agents-for-mac.md)
